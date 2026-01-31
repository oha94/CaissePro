<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Categorie;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    public function index(Request $request)
    {
        $restaurantId = $request->header('X-Restaurant-ID');
        if (!$restaurantId) {
            return response()->json([]);
        }
        return response()->json(Categorie::where('restaurant_id', $restaurantId)->get());
    }

    private function checkManager(Request $request)
    {
        $user = $request->user();

        if (!$user) {
            abort(401, 'Non authentifié.');
        }

        if (!$user->relationLoaded('role')) {
            $user->load('role');
        }

        if (!$user->isManager()) {
            abort(403, 'Accès réservé aux gérants.');
        }
        return $user;
    }

    public function store(Request $request)
    {
        $user = $this->checkManager($request);
        $restaurantId = $user->restaurant_id;

        $validated = $request->validate([
            'name' => 'required|string|max:255',
        ]);

        $validated['restaurant_id'] = $restaurantId;

        $category = Categorie::create($validated);
        return response()->json($category, 201);
    }

    public function show(Categorie $category)
    {
        return response()->json($category);
    }

    public function update(Request $request, Categorie $category)
    {
        $user = $this->checkManager($request);

        if ($category->restaurant_id !== $user->restaurant_id) {
            abort(403, 'Action non autorisée sur cette catégorie.');
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
        ]);

        $category->update($validated);
        return response()->json($category);
    }

    public function destroy(Request $request, Categorie $category)
    {
        $user = $this->checkManager($request);

        if ($category->restaurant_id !== $user->restaurant_id) {
            abort(403, 'Action non autorisée sur cette catégorie.');
        }

        $category->delete();
        return response()->json(null, 204);
    }
}
