<?php

namespace App\Http\Controllers;

use App\Models\Salle;
use App\Models\Restaurant;
use Inertia\Inertia;
use Illuminate\Http\Request;

class SalleController extends Controller
{
    public function index()
    {
        return Inertia::render('salles/index', [
            'salles' => Salle::with('restaurant')->withCount('tables')->get()
        ]);
    }

    public function create()
    {
        return Inertia::render('salles/create', [
            'restaurants' => Restaurant::all()
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'restaurant_id' => 'required|exists:restaurants,id',
        ]);

        Salle::create($validated);

        return redirect()->route('salles.index');
    }

    public function edit(Salle $salle) // Fix variable name match
    {
        return Inertia::render('salles/edit', [
            'salle' => $salle,
            'restaurants' => Restaurant::all()
        ]);
    }

    public function update(Request $request, Salle $salle) // Fix variable name
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'restaurant_id' => 'required|exists:restaurants,id',
        ]);

        $salle->update($validated);

        return redirect()->route('salles.index');
    }

    public function destroy(Salle $salle) // Fix variable name
    {
        $salle->delete();

        return redirect()->route('salles.index');
    }
}
