<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Restaurant;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class RestaurantController extends Controller
{
    public function index()
    {
        $user = auth()->user();
        if ($user->role && $user->role->name === 'Admin') {
            return response()->json(Restaurant::with([
                'users' => function ($query) {
                    $query->whereHas('role', function ($q) {
                        $q->where('name', 'Manager');
                    });
                }
            ])->get());
        }

        // If Manager/User, return only their restaurant
        if ($user->restaurant_id) {
            return response()->json(Restaurant::where('id', $user->restaurant_id)->get());
        }

        return response()->json([]);
    }

    public function store(Request $request)
    {
        // Admin only
        if (auth()->user()->role->name !== 'Admin') {
            abort(403, 'Unauthorized');
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'address' => 'nullable|string',
            'phone' => 'nullable|string',
        ]);

        $restaurant = Restaurant::create($validated);
        return response()->json($restaurant, 201);
    }

    public function show(Restaurant $restaurant)
    {
        // Check access
        $user = auth()->user();
        if ($user->role->name !== 'Admin' && $user->restaurant_id !== $restaurant->id) {
            abort(403, 'Unauthorized');
        }
        return response()->json($restaurant);
    }

    public function update(Request $request, Restaurant $restaurant)
    {
        // Admin or Manager of this restaurant
        $user = auth()->user();
        if ($user->role->name !== 'Admin' && $user->restaurant_id !== $restaurant->id) {
            abort(403, 'Unauthorized');
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'address' => 'nullable|string',
            'phone' => 'nullable|string',
        ]);

        $restaurant->update($validated);
        return response()->json($restaurant);
    }

    public function destroy(Restaurant $restaurant)
    {
        if (auth()->user()->role->name !== 'Admin') {
            abort(403, 'Unauthorized');
        }

        $restaurant->delete();
        return response()->json(null, 204);
    }
}
