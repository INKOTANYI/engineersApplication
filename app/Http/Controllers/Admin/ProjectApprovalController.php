<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Project;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class ProjectApprovalController extends Controller
{
    public function index(Request $request)
    {
        $tab = $request->get('tab', 'pending');
        $query = Project::with('owner','images')->orderByDesc('id');
        if ($tab === 'approved') {
            $query->where('is_approved', true);
        } elseif ($tab === 'rejected') {
            $query->where('is_approved', false)->whereNotNull('approved_at');
        } else {
            $query->where('is_approved', false)->whereNull('approved_at');
        }
        $projects = $query->paginate(12)->withQueryString();
        return Inertia::render('Admin/Projects/Index', [
            'tab' => $tab,
            'projects' => $projects,
        ]);
    }

    public function approve(Project $project)
    {
        $project->update([
            'is_approved' => true,
            'approved_at' => now(),
            'approved_by' => Auth::id(),
        ]);
        return back()->with('status', 'Project approved');
    }

    public function reject(Project $project, Request $request)
    {
        $project->update([
            'is_approved' => false,
            'approved_at' => now(),
            'approved_by' => Auth::id(),
        ]);
        return back()->with('status', 'Project rejected');
    }
}
