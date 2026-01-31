<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Table;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class TableController extends Controller
{
    public function index(Request $request)
    {
        // Tables can be fetched with their Salle
        $query = Table::with('salle');
        if ($request->has('restaurant_id')) {
            $query->where('restaurant_id', $request->restaurant_id);
        }
        $tables = $query->get();
        return response()->json($tables);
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

        $validated = $request->validate([
            'number' => 'required|string|max:50',
            'salle_id' => 'nullable|exists:salles,id',
            'status' => 'required|string|in:available,occupied,reserved',
        ]);

        $table = Table::create([
            'number' => $validated['number'],
            'salle_id' => $validated['salle_id'],
            'status' => $validated['status'],
            'restaurant_id' => $user->restaurant_id,
        ]);

        return response()->json($table, 201);
    }

    public function show(Table $table)
    {
        return response()->json($table->load('salle'));
    }

    public function update(Request $request, Table $table)
    {
        $user = $this->checkManager($request);

        if ($table->restaurant_id !== $user->restaurant_id) {
            abort(403, 'Action non autorisée sur cette table.');
        }

        $validated = $request->validate([
            'number' => 'required|string|max:50',
            'salle_id' => 'nullable|exists:salles,id',
            'status' => 'required|string|in:available,occupied,reserved',
        ]);

        $table->update($validated);

        return response()->json($table);
    }

    public function destroy(Request $request, Table $table)
    {
        $user = $this->checkManager($request);

        if ($table->restaurant_id !== $user->restaurant_id) {
            abort(403, 'Action non autorisée sur cette table.');
        }

        $table->delete();
        return response()->json(null, 204);
    }
}
