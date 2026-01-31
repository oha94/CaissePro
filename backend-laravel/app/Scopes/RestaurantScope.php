<?php

namespace App\Scopes;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Scope;
use Illuminate\Support\Facades\Auth;

class RestaurantScope implements Scope
{
    /**
     * Apply the scope to a given Eloquent query builder.
     */
    public function apply(Builder $builder, Model $model): void
    {
        if (Auth::hasUser() && !request()->is('api/login')) {
            $user = Auth::user();

            // If user belongs to a restaurant, restrict the query
            if ($user->restaurant_id) {
                $builder->where($model->getTable() . '.restaurant_id', $user->restaurant_id);
            } elseif (request()->header('X-Restaurant-ID') && request()->header('X-Restaurant-ID') !== 'all') {
                // If user is Admin (no restaurant_id) and requests a specific restaurant via Header
                $builder->where($model->getTable() . '.restaurant_id', request()->header('X-Restaurant-ID'));
            }
            // If user is Admin and no specific restaurant requested (or 'all'), show everything.
        }
    }
}
