<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Categorie extends Model
{
    use \App\Traits\BelongsToRestaurant;

    protected $fillable = ['name', 'restaurant_id'];

    public function produits()
    {
        return $this->hasMany(Produit::class);
    }
}
