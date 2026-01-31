<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Restaurant extends Model
{
    protected $fillable = ['name', 'address', 'phone'];

    public function users()
    {
        return $this->hasMany(User::class);
    }

    public function salles()
    {
        return $this->hasMany(Salle::class);
    }

    public function tables()
    {
        return $this->hasMany(Table::class);
    }

    public function caisses()
    {
        return $this->hasMany(Caisse::class);
    }

    public function produits()
    {
        return $this->hasMany(Produit::class);
    }

    public function categories()
    {
        return $this->hasMany(Categorie::class);
    }
}
