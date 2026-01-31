<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Table extends Model
{
    use \App\Traits\BelongsToRestaurant;

    protected $fillable = ['number', 'salle_id', 'status', 'restaurant_id'];

    public function salle()
    {
        return $this->belongsTo(Salle::class);
    }

    public function commandes()
    {
        return $this->hasMany(Commande::class);
    }
}
