<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Payment extends Model
{
    use HasFactory;

    protected $fillable = ['commande_id', 'caisse_session_id', 'amount', 'payment_method'];

    public function commande()
    {
        return $this->belongsTo(Commande::class);
    }

    public function caisseSession()
    {
        return $this->belongsTo(CaisseSession::class);
    }
}
