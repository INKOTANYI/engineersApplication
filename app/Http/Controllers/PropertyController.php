<?php

namespace App\Http\Controllers;

use App\Models\Property;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class PropertyController extends Controller
{
    public function index(Request $request)
    {
        $user = Auth::user();
        $rows = Property::where('user_id', $user->id)
            ->latest('id')
            ->paginate(10)
            ->through(function ($p) {
                return [
                    'id' => $p->id,
                    'title' => $p->title,
                    'type' => $p->type,
                    'purpose' => $p->purpose,
                    'price' => $p->price,
                    'currency' => $p->currency,
                    'status' => $p->status,
                    'featured' => $p->featured,
                    'created_at' => $p->created_at,
                ];
            });
        return Inertia::render('Properties/Index', [ 'items' => $rows ]);
    }

    public function create()
    {
        return Inertia::render('Properties/Create', [
            'defaults' => [ 'currency' => 'RWF', 'purpose' => 'sale' ],
        ]);
    }

    public function store(Request $request)
    {
        $user = Auth::user();
        $type = $request->input('type');
        $allowedRent = ($type === 'house' || $type === 'villa') ? ['monthly'] : ['daily','weekly','monthly','yearly'];
        $allowedPurpose = ($type === 'plot') ? ['sale'] : ['sale','rent'];
        $data = $request->validate([
            'type' => 'required|in:house,plot,villa,apartment,furniture,material',
            'purpose' => ['nullable', 'in:'.implode(',', $allowedPurpose)],
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'price' => 'nullable|numeric|min:0',
            'currency' => 'required|string|size:3',
            'negotiable' => 'boolean',
            'rent_period' => ['nullable', 'in:'.implode(',', $allowedRent)],
            'province_id' => 'nullable|integer',
            'district_id' => 'nullable|integer',
            'sector_id' => 'nullable|integer',
            'address_text' => 'nullable|string|max:255',
            'neighborhood' => 'nullable|string|max:255',
            'bedrooms' => 'nullable|integer|min:0',
            'bathrooms' => 'nullable|integer|min:0',
            'parking_spaces' => 'nullable|integer|min:0',
            'area_m2' => 'nullable|numeric|min:0',
            'year_built' => 'nullable|integer|min:1800|max:'.(date('Y')+1),
            'condition' => 'nullable|in:new,used,renovated,needs_renovation',
            'amenities' => 'nullable|array',
            'brand' => 'nullable|string|max:255',
            'model' => 'nullable|string|max:255',
            'unit' => 'nullable|in:piece,set,bag,ton,m3,m2,kg,other',
            'quantity_available' => 'nullable|integer|min:0',
            'contact_phone' => 'nullable|string|max:25',
            'contact_whatsapp' => 'nullable|string|max:25',
        ]);
        $slug = Str::slug($data['title']);
        $i = 0;
        while (Property::where('slug', $i ? $slug.'-'.$i : $slug)->exists()) { $i++; }
        $data['slug'] = $i ? $slug.'-'.$i : $slug;
        $data['user_id'] = $user->id;
        $data['status'] = 'pending';
        $p = Property::create($data);
        return redirect()->route('properties.edit', $p->id)->with('success', 'Property created and pending approval');
    }

    public function edit(Property $property)
    {
        $this->authorizeOwner($property);
        return Inertia::render('Properties/Edit', [ 'item' => $property ]);
    }

    public function update(Request $request, Property $property)
    {
        $this->authorizeOwner($property);
        $type = $request->input('type');
        $allowedRent = ($type === 'house' || $type === 'villa') ? ['monthly'] : ['daily','weekly','monthly','yearly'];
        $allowedPurpose = ($type === 'plot') ? ['sale'] : ['sale','rent'];
        $data = $request->validate([
            'type' => 'required|in:house,plot,villa,apartment,furniture,material',
            'purpose' => ['nullable', 'in:'.implode(',', $allowedPurpose)],
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'price' => 'nullable|numeric|min:0',
            'currency' => 'required|string|size:3',
            'negotiable' => 'boolean',
            'rent_period' => ['nullable', 'in:'.implode(',', $allowedRent)],
            'province_id' => 'nullable|integer',
            'district_id' => 'nullable|integer',
            'sector_id' => 'nullable|integer',
            'address_text' => 'nullable|string|max:255',
            'neighborhood' => 'nullable|string|max:255',
            'bedrooms' => 'nullable|integer|min:0',
            'bathrooms' => 'nullable|integer|min:0',
            'parking_spaces' => 'nullable|integer|min:0',
            'area_m2' => 'nullable|numeric|min:0',
            'year_built' => 'nullable|integer|min:1800|max:'.(date('Y')+1),
            'condition' => 'nullable|in:new,used,renovated,needs_renovation',
            'amenities' => 'nullable|array',
            'brand' => 'nullable|string|max:255',
            'model' => 'nullable|string|max:255',
            'unit' => 'nullable|in:piece,set,bag,ton,m3,m2,kg,other',
            'quantity_available' => 'nullable|integer|min:0',
            'contact_phone' => 'nullable|string|max:25',
            'contact_whatsapp' => 'nullable|string|max:25',
        ]);
        $property->update($data);
        return back()->with('success', 'Property updated');
    }

    public function destroy(Property $property)
    {
        $this->authorizeOwner($property);
        $property->delete();
        return redirect()->route('properties.index')->with('success', 'Property removed');
    }

    private function authorizeOwner(Property $property): void
    {
        $user = Auth::user();
        if (!$user || ($property->user_id !== $user->id && !$user->is_admin)) {
            abort(403);
        }
    }

    // Public show by slug (approved only, unless owner/admin)
    public function showPublic(string $slug)
    {
        $p = Property::with(['media','user:id,name,email,phone'])
            ->where('slug', $slug)
            ->firstOrFail();
        $user = Auth::user();
        $isOwnerOrAdmin = $user && ($user->id === $p->user_id || $user->is_admin);
        if ($p->status !== 'approved' && !$isOwnerOrAdmin) {
            abort(404);
        }
        // Minimal payload; frontend can expand later
        return Inertia::render('Properties/Show', [
            'item' => [
                'id' => $p->id,
                'title' => $p->title,
                'type' => $p->type,
                'purpose' => $p->purpose,
                'price' => $p->price,
                'currency' => $p->currency,
                'negotiable' => $p->negotiable,
                'location' => [
                    'province_id' => $p->province_id,
                    'district_id' => $p->district_id,
                    'sector_id' => $p->sector_id,
                    'address_text' => $p->address_text,
                ],
                'status' => $p->status,
                'featured' => $p->featured,
                'media' => $p->media->map(fn($m)=>['id'=>$m->id,'path'=>$m->path]),
                'engineer' => [
                    'name' => $p->user?->name,
                    'email' => $p->user?->email,
                    'phone' => $p->user?->phone,
                ],
            ],
        ]);
    }
}
