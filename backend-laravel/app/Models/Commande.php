<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Commande extends Model
{
    use \App\Traits\BelongsToRestaurant;

    protected $fillable = ['table_id', 'user_id', 'status', 'total', 'restaurant_id'];

    public function table()
    {
        return $this->belongsTo(Table::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function items()
    {
        return $this->hasMany(LigneCommande::class);
    }

    public function payments()
    {
        return $this->hasMany(Payment::class);
    }
}
