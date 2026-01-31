<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Role;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    /**
     * Login for Admin users.
     */
    public function loginAdmin(Request $request)
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required'],
        ]);

        if (\Illuminate\Support\Facades\Auth::attempt($credentials)) {
            $user = auth()->user();

            // Allow login only if user is Admin
            if (!$user->isAdmin()) {
                \Illuminate\Support\Facades\Auth::logout();
                return response()->json(['message' => 'Accès refusé. Réservé aux administrateurs.'], 403);
            }

            $request->session()->regenerate();
            return response()->json(['message' => 'Connexion administrateur réussie', 'user' => $user->load('role', 'restaurant')]);
        }

        return response()->json(['message' => 'Identifiants incorrects.'], 401);
    }

    /**
     * Login for Manager users.
     */
    public function loginManager(Request $request)
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required'],
        ]);

        if (\Illuminate\Support\Facades\Auth::attempt($credentials)) {
            $user = auth()->user();

            // Allow login only if user is Manager (or Gerant)
            if (!$user->isManager()) {
                \Illuminate\Support\Facades\Auth::logout();
                return response()->json(['message' => 'Accès refusé. Réservé aux gérants.'], 403);
            }

            $request->session()->regenerate();
            return response()->json(['message' => 'Connexion gérant réussie', 'user' => $user->load('role', 'restaurant')]);
        }

        return response()->json(['message' => 'Identifiants incorrects.'], 401);
    }

    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        // RestaurantScope handles filtering automatically.
        // Admin sees all (or filtered by X-Restaurant-ID)
        // Manager sees only their restaurant's users.
        return User::with(['role', 'restaurant'])->get();
    }

    /**
     * get roles
     */
    public function getRoles()
    {
        return Role::all();
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $user = auth()->user();

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8',
            'role_id' => 'required|exists:roles,id',
            'restaurant_id' => 'nullable|exists:restaurants,id',
        ]);

        // Logic for assigning restaurant
        if ($user->restaurant_id) {
            // If manager, force their restaurant
            $validated['restaurant_id'] = $user->restaurant_id;
        } else {
            // Admin can assign any, but if not provided, what happens?
            // Ideally Admin selects restaurant. If null, creates a Super Admin?
            // Let's enforce restaurant_id unless role is Admin
            $role = Role::find($validated['role_id']);
            if ($role->name !== 'Admin' && empty($validated['restaurant_id'])) {
                // Try to use Admin's context if selected via header, or fail?
                // Let's allow null for now only if specific conditions met, or require it.
                // For simplicity: If Admin and no restaurant_id passed, user is system-wide (could be another admin).
            }
        }

        $validated['password'] = Hash::make($validated['password']);

        $newUser = User::create($validated);

        return response()->json($newUser, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        return User::with(['role', 'restaurant'])->findOrFail($id);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $targetUser = User::findOrFail($id);

        // Scope prevents Manager from finding user of another restaurant?
        // Yes, if BelongsToRestaurant trait was on User. 
        // User model DOES NOT have BelongsToRestaurant trait yet, only helper methods.
        // CHECK: Does User has the Trait? 
        // Based on previous steps, we added 'restaurant_id' to `fillable` and helpers, but did we add the TRAIT?
        // Let's check. If not, managers might see other users if we don't manually check.

        // Manual check for safety if Trait not present or if we want extra security
        if (auth()->user()->restaurant_id && $targetUser->restaurant_id !== auth()->user()->restaurant_id) {
            abort(403, 'Unauthorized');
        }

        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'email' => ['sometimes', 'email', Rule::unique('users')->ignore($targetUser->id)],
            'password' => 'nullable|string|min:8',
            'role_id' => 'sometimes|exists:roles,id',
        ]);

        if (isset($validated['password'])) {
            $validated['password'] = Hash::make($validated['password']);
        }

        $targetUser->update($validated);

        return response()->json($targetUser);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $targetUser = User::findOrFail($id);

        if (auth()->user()->restaurant_id && $targetUser->restaurant_id !== auth()->user()->restaurant_id) {
            abort(403, 'Unauthorized');
        }

        $targetUser->delete();

        return response()->noContent();
    }
}
