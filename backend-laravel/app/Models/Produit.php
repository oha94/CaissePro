<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Produit extends Model
{
    use \App\Traits\BelongsToRestaurant;

    protected $fillable = ['name', 'price', 'description', 'categorie_id', 'restaurant_id', 'image'];

    public function categorie()
    {
        return $this->belongsTo(Categorie::class);
    }

    public function restaurant()
    {
        return $this->belongsTo(Restaurant::class);
    }
}
