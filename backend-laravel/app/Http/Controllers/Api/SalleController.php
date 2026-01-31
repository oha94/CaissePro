<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Salle;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class SalleController extends Controller
{
    public function index(Request $request)
    {
        $query = Salle::with('tables');
        if ($request->has('restaurant_id')) {
            $query->where('restaurant_id', $request->restaurant_id);
        }
        $salles = $query->get();
        return response()->json($salles);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'restaurant_id' => 'required|exists:restaurants,id',
        ]);

        $salle = Salle::create([
            'name' => $validated['name'],
            'restaurant_id' => $validated['restaurant_id'],
        ]);

        return response()->json($salle, 201);
    }

    public function show(Salle $salle)
    {
        return response()->json($salle->load('tables'));
    }

    public function update(Request $request, Salle $salle)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
        ]);

        $salle->update($validated);

        return response()->json($salle);
    }

    public function destroy(Salle $salle)
    {
        $salle->delete();
        return response()->json(null, 204);
    }
}
