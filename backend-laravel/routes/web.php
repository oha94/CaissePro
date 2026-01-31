<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;

Route::get('/', function () {
    return Inertia::render('welcome', [
        'canRegister' => Features::enabled(Features::registration()),
    ]);
})->name('home');

Route::get('dashboard', function () {
    return Inertia::render('dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::resource('restaurants', App\Http\Controllers\RestaurantController::class);
    Route::resource('categories', App\Http\Controllers\CategoryController::class);
    Route::resource('products', App\Http\Controllers\ProductController::class);
    Route::resource('tables', App\Http\Controllers\TableController::class);
    Route::resource('salles', App\Http\Controllers\SalleController::class);
    Route::get('/pos', [App\Http\Controllers\POSController::class, 'index'])->name('pos.index');
});

require __DIR__ . '/settings.php';
