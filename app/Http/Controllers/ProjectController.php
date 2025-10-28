<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Models\ProjectImage;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use Inertia\Inertia;

class ProjectController extends Controller
{
    public function index()
    {
        $user = Auth::user();
        $projects = Project::with(['images','province','district','sector'])
            ->where('user_id', $user->id)
            ->orderByDesc('id')
            ->paginate(9)
            ->withQueryString();
        return Inertia::render('Dashboard/Projects/Index', [
            'projects' => $projects,
        ]);
    }

    public function create()
    {
        $provinces = Schema::hasTable('provinces')
            ? DB::table('provinces')->select('id','name')->orderBy('name')->get()
            : collect();
        return Inertia::render('Dashboard/Projects/Create', [
            'provinces' => $provinces,
        ]);
    }

    public function store(Request $request)
    {
        $user = Auth::user();
        $data = $request->validate([
            'name' => ['required','string','max:255'],
            'description' => ['nullable','string'],
            'status' => ['required','in:idea,ongoing,finished'],
            'province_id' => ['nullable','integer','exists:provinces,id'],
            'district_id' => ['nullable','integer','exists:districts,id'],
            'sector_id' => ['nullable','integer','exists:sectors,id'],
            'images.*' => ['nullable','image','mimes:jpg,jpeg,png,webp','max:4096'],
            'diagram' => ['nullable','image','mimes:jpg,jpeg,png,webp','max:6144'],
        ]);

        $slugBase = Str::slug($data['name']);
        $slug = $slugBase;
        $i = 1;
        while (Project::where('slug', $slug)->exists()) {
            $slug = $slugBase.'-'.(++$i);
        }

        DB::beginTransaction();
        try {
            $project = Project::create([
                'user_id' => $user->id,
                'province_id' => $data['province_id'] ?? null,
                'district_id' => $data['district_id'] ?? null,
                'sector_id' => $data['sector_id'] ?? null,
                'name' => $data['name'],
                'slug' => $slug,
                'description' => $data['description'] ?? null,
                'status' => $data['status'],
                'is_approved' => false,
            ]);

            if ($request->hasFile('images')) {
                $order = 0;
                foreach ($request->file('images') as $file) {
                    $path = $file->store('public/projects/'.$project->id);
                    $publicPath = Storage::url($path); // /storage/...
                    ProjectImage::create([
                        'project_id' => $project->id,
                        'path' => $publicPath,
                        'caption' => null,
                        'is_cover' => $order === 0,
                        'order' => $order,
                    ]);
                    $order++;
                }
            }

            // Optional diagram upload (single image)
            if ($request->hasFile('diagram')) {
                $file = $request->file('diagram');
                $path = $file->store('public/projects/'.$project->id);
                $publicPath = Storage::url($path);
                ProjectImage::create([
                    'project_id' => $project->id,
                    'path' => $publicPath,
                    'caption' => 'diagram',
                    'is_cover' => false,
                    'order' => 999,
                ]);
            }

            DB::commit();
        } catch (\Throwable $e) {
            DB::rollBack();
            throw $e;
        }

        return redirect()->route('projects.index')
            ->with('status', 'Project submitted for approval.')
            ->with('success', 'Project submitted for approval.');
    }

    public function edit(Project $project)
    {
        $this->authorizeOwner($project);
        $project->load('images');
        $provinces = Schema::hasTable('provinces')
            ? DB::table('provinces')->select('id','name')->orderBy('name')->get()
            : collect();
        return Inertia::render('Dashboard/Projects/Edit', [
            'project' => $project,
            'provinces' => $provinces,
        ]);
    }

    public function update(Request $request, Project $project)
    {
        $this->authorizeOwner($project);
        $data = $request->validate([
            'name' => ['required','string','max:255'],
            'description' => ['nullable','string'],
            'status' => ['required','in:idea,ongoing,finished'],
            'province_id' => ['nullable','integer','exists:provinces,id'],
            'district_id' => ['nullable','integer','exists:districts,id'],
            'sector_id' => ['nullable','integer','exists:sectors,id'],
            'images.*' => ['nullable','image','mimes:jpg,jpeg,png,webp','max:4096'],
        ]);

        $project->update([
            'name' => $data['name'],
            'description' => $data['description'] ?? null,
            'status' => $data['status'],
            'province_id' => $data['province_id'] ?? null,
            'district_id' => $data['district_id'] ?? null,
            'sector_id' => $data['sector_id'] ?? null,
            'is_approved' => false, // re-approval on changes
            'approved_at' => null,
            'approved_by' => null,
        ]);

        if ($request->hasFile('images')) {
            $order = $project->images()->count();
            foreach ($request->file('images') as $file) {
                $path = $file->store('public/projects/'.$project->id);
                $publicPath = Storage::url($path);
                ProjectImage::create([
                    'project_id' => $project->id,
                    'path' => $publicPath,
                    'caption' => null,
                    'is_cover' => false,
                    'order' => $order,
                ]);
                $order++;
            }
        }

        // Optional diagram upload (single image)
        if ($request->hasFile('diagram')) {
            $path = $request->file('diagram')->store('public/projects/'.$project->id);
            $publicPath = Storage::url($path);
            ProjectImage::create([
                'project_id' => $project->id,
                'path' => $publicPath,
                'caption' => 'diagram',
                'is_cover' => false,
                'order' => 999,
            ]);
        }

        return redirect()->route('projects.edit', $project->id)
            ->with('status', 'Project updated and pending approval.')
            ->with('success', 'Project updated and pending approval.');
    }

    public function destroy(Project $project)
    {
        $this->authorizeOwner($project);
        // Delete images files
        foreach ($project->images as $img) {
            if ($img->path) {
                $diskPath = str_replace('/storage/', 'public/', $img->path);
                Storage::delete($diskPath);
            }
        }
        $project->delete();
        return redirect()->route('projects.index')->with('status', 'Project deleted')->with('success', 'Project deleted');
    }

    // Public single project view by slug
    public function showPublic(string $slug)
    {
        $project = Project::with(['images','province','district','sector'])
            ->where('slug', $slug)
            ->firstOrFail();

        // Related projects: same province or same owner
        $related = Project::with(['images'])
            ->where('id', '!=', $project->id)
            ->when($project->province_id, function($q) use ($project) {
                $q->where('province_id', $project->province_id);
            }, function($q) use ($project) {
                $q->where('user_id', $project->user_id);
            })
            ->latest('id')
            ->limit(6)
            ->get()
            ->map(function($p){
                $cover = $p->images->sortBy('order')->first();
                return [
                    'id' => $p->id,
                    'name' => $p->name,
                    'slug' => $p->slug,
                    'cover' => $cover?->path,
                    'status' => $p->status,
                ];
            });

        return Inertia::render('Projects/Show', [
            'project' => [
                'id' => $project->id,
                'name' => $project->name,
                'slug' => $project->slug,
                'description' => $project->description,
                'status' => $project->status,
                'created_at' => $project->created_at,
                'location' => [
                    'province' => optional($project->province)->name,
                    'district' => optional($project->district)->name,
                    'sector' => optional($project->sector)->name,
                ],
                'images' => $project->images->map(function($img){
                    return [
                        'id' => $img->id,
                        'path' => $img->path,
                        'caption' => $img->caption,
                        'is_cover' => (bool) $img->is_cover,
                        'order' => $img->order,
                    ];
                }),
            ],
            'related' => $related,
        ]);
    }

    private function authorizeOwner(Project $project): void
    {
        if ($project->user_id !== Auth::id()) {
            abort(403);
        }
    }
}
