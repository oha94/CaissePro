<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Produit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        $restaurantId = $request->header('X-Restaurant-ID');
        if (!$restaurantId) {
            return response()->json([]);
        }

        $products = Produit::where('restaurant_id', $restaurantId)
            ->with(['categorie', 'restaurant'])
            ->get();

        $products->transform(function ($product) {
            $product->image_url = $product->image ? asset('storage/' . $product->image) : null;
            return $product;
        });

        return response()->json($products);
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
            'price' => 'required|numeric|min:0',
            'description' => 'nullable|string',
            'image' => 'nullable|image|max:2048',
            'categorie_id' => 'required|exists:categories,id',
        ]);

        $validated['restaurant_id'] = $restaurantId;

        if ($request->hasFile('image')) {
            $path = $request->file('image')->store('products', 'public');
            $validated['image'] = $path;
        }

        $product = Produit::create($validated);
        return response()->json($product, 201);
    }

    public function show(Produit $product)
    {
        $product->load(['categorie', 'restaurant']);
        $product->image_url = $product->image ? asset('storage/' . $product->image) : null;
        return response()->json($product);
    }

    public function update(Request $request, Produit $product)
    {
        \Illuminate\Support\Facades\Log::info('Product update attempt', [
            'user' => $request->user()?->id ?? 'Guest',
            'role' => $request->user()?->role?->name ?? 'None',
            'headers' => $request->headers->all(),
            'data' => $request->all(),
            'product_id' => $product->id,
            'product_restaurant' => $product->restaurant_id,
            'user_restaurant' => $request->user()?->restaurant_id ?? 'None'
        ]);

        $user = $this->checkManager($request);

        if ($product->restaurant_id !== $user->restaurant_id) {
            \Illuminate\Support\Facades\Log::warning('Unauthorized update attempt', ['user' => $user->id, 'product' => $product->id]);
            abort(403, 'Action non autorisée sur ce produit.');
        }

        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'price' => 'sometimes|required|numeric|min:0',
            'description' => 'nullable|string',
            'image' => 'nullable|image|max:2048',
            'categorie_id' => 'sometimes|required|exists:categories,id',
        ]);

        if ($request->hasFile('image')) {
            if ($product->image) {
                Storage::disk('public')->delete($product->image);
            }
            $path = $request->file('image')->store('products', 'public');
            $validated['image'] = $path;
        }

        $product->update($validated);
        return response()->json($product);
    }

    public function destroy(Request $request, Produit $product)
    {
        \Illuminate\Support\Facades\Log::info('Product delete attempt', [
            'user' => $request->user()?->id ?? 'Guest',
            'product_id' => $product->id,
            'headers' => $request->headers->all()
        ]);

        $user = $this->checkManager($request);

        if ($product->restaurant_id !== $user->restaurant_id) {
            \Illuminate\Support\Facades\Log::warning('Unauthorized delete attempt', ['user' => $user->id, 'product' => $product->id]);
            abort(403, 'Action non autorisée sur ce produit.');
        }

        if ($product->image) {
            Storage::disk('public')->delete($product->image);
        }
        $product->delete();
        return response()->json(null, 204);
    }
}
