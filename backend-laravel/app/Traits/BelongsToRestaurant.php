<?php

namespace App\Traits;

use App\Models\Restaurant;
use App\Scopes\RestaurantScope;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

trait BelongsToRestaurant
{
    /**
     * The "booted" method of the model.
     */
    protected static function bootBelongsToRestaurant(): void
    {
        static::addGlobalScope(new RestaurantScope);

        static::creating(function ($model) {
            if (auth()->check() && auth()->user()->restaurant_id) {
                $model->restaurant_id = auth()->user()->restaurant_id;
            }
        });
    }

    /**
     * Get the restaurant that owns the model.
     */
    public function restaurant(): BelongsTo
    {
        return $this->belongsTo(Restaurant::class);
    }
}
