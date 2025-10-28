<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PropertyMedia extends Model
{
    use HasFactory;

    protected $fillable = [
        'property_id','path','kind','order','caption',
    ];

    public function property()
    {
        return $this->belongsTo(Property::class);
    }
}
