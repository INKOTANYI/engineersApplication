<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Property extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'user_id','type','purpose','title','slug','description',
        'price','currency','negotiable','rent_period',
        'province_id','district_id','sector_id','address_text','neighborhood','lat','lng',
        'bedrooms','bathrooms','parking_spaces','area_m2','year_built','condition','amenities',
        'brand','model','unit','quantity_available',
        'contact_phone','contact_whatsapp',
        'status','approved_by','approved_at','rejection_reason','featured','featured_until','views_count',
    ];

    protected $casts = [
        'negotiable' => 'boolean',
        'featured' => 'boolean',
        'approved_at' => 'datetime',
        'featured_until' => 'datetime',
        'amenities' => 'array',
        'lat' => 'decimal:7',
        'lng' => 'decimal:7',
        'area_m2' => 'decimal:2',
        'price' => 'decimal:2',
    ];

    // Relationships
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function approvedBy()
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    public function media()
    {
        return $this->hasMany(PropertyMedia::class)->orderBy('order');
    }

    // Scopes
    public function scopeApproved($q) { return $q->where('status', 'approved'); }
    public function scopePending($q) { return $q->where('status', 'pending'); }
    public function scopeFeatured($q) { return $q->where('featured', true); }
}
