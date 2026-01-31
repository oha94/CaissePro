<?php

namespace App\Http\Controllers;

use App\Models\Table;
use App\Models\Salle;
use Inertia\Inertia;
use Illuminate\Http\Request;

class TableController extends Controller
{
    public function index()
    {
        // Usually tables are viewed within a Salle or mostly just managed via API for layout
        // But here is a list view
        return Inertia::render('tables/index', [
            'tables' => Table::with('salle.restaurant')->get()
        ]);
    }

    public function create()
    {
        return Inertia::render('tables/create', [
            'salles' => Salle::with('restaurant')->get()
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'number' => 'required|string|max:50',
            'salle_id' => 'required|exists:salles,id',
            'status' => 'required|string|in:available,occupied,reserved',
        ]);

        Table::create($validated);

        return redirect()->route('tables.index');
    }

    public function edit(Table $table)
    {
        return Inertia::render('tables/edit', [
            'table' => $table,
            'salles' => Salle::with('restaurant')->get()
        ]);
    }

    public function update(Request $request, Table $table)
    {
        $validated = $request->validate([
            'number' => 'required|string|max:50',
            'salle_id' => 'required|exists:salles,id',
            'status' => 'required|string|in:available,occupied,reserved',
        ]);

        $table->update($validated);

        return redirect()->route('tables.index');
    }

    public function destroy(Table $table)
    {
        $table->delete();

        return redirect()->route('tables.index');
    }
}
