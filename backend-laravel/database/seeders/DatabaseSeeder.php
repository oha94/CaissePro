<?php

namespace Database\Seeders;

use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $adminRole = \App\Models\Role::firstOrCreate(['name' => 'Admin'], ['description' => 'Administrateur du système']);
        $managerRole = \App\Models\Role::firstOrCreate(['name' => 'Manager'], ['description' => 'Gérant du restaurant']);
        $waiterRole = \App\Models\Role::firstOrCreate(['name' => 'Serveur'], ['description' => 'Serveur en salle']);
        $kitchenRole = \App\Models\Role::firstOrCreate(['name' => 'Cuisinier'], ['description' => 'Personnel de cuisine']);

        $restaurant = \App\Models\Restaurant::create([
            'name' => 'Le Gourmet',
            'address' => '123 Rue de la Gastronomie',
            'phone' => '0123456789',
        ]);

        User::factory()->create([
            'name' => 'Admin User',
            'email' => 'admin@example.com',
            'password' => bcrypt('password'), // Explicit password
            'role_id' => $adminRole->id,
            // 'restaurant_id' => $restaurant->id, // Admin should not belong to a restaurant
        ]);
    }
}
