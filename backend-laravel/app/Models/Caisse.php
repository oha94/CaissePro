<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Caisse extends Model
{
    use \App\Traits\BelongsToRestaurant;

    protected $fillable = ['name', 'restaurant_id'];

    public function restaurant()
    {
        return $this->belongsTo(Restaurant::class);
    }

    public function sessions()
    {
        return $this->hasMany(CaisseSession::class);
    }
}
