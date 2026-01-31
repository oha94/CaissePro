<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\RestaurantController;



Route::apiResource('users', \App\Http\Controllers\UserController::class);
Route::get('roles', [\App\Http\Controllers\UserController::class, 'getRoles']);
Route::post('admin/login', [\App\Http\Controllers\UserController::class, 'loginAdmin']);
Route::post('manager/login', [\App\Http\Controllers\UserController::class, 'loginManager']);
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', function (Request $request) {
        return $request->user()->load('role', 'restaurant');
    });

    Route::apiResource('products', ProductController::class);
    Route::apiResource('categories', CategoryController::class);
    Route::apiResource('restaurants', RestaurantController::class);
    Route::apiResource('salles', \App\Http\Controllers\Api\SalleController::class);
    Route::apiResource('tables', \App\Http\Controllers\Api\TableController::class);

    Route::prefix('caisse')->group(function () {
        Route::get('/status', [\App\Http\Controllers\Api\CaisseController::class, 'getStatus']);
        Route::post('/session/open', [\App\Http\Controllers\Api\CaisseController::class, 'openSession']);
        Route::post('/session/close', [\App\Http\Controllers\Api\CaisseController::class, 'closeSession']);
        Route::get('/orders/pending', [\App\Http\Controllers\Api\CaisseController::class, 'getPendingOrders']);
        Route::post('/order', [\App\Http\Controllers\Api\CaisseController::class, 'createOrder']);
        Route::post('/payment/{commande}', [\App\Http\Controllers\Api\CaisseController::class, 'processPayment']);
        Route::get('/orders/history', [\App\Http\Controllers\Api\CaisseController::class, 'getSalesHistory']);
        Route::post('/table/{table}/pay', [App\Http\Controllers\Api\CaisseController::class, 'payTable']);
    });
});

Route::get('/debug-user', function () {
    $user = \App\Models\User::where('email', 'admin@example.com')->first();
    return response()->json([
        'exists' => $user ? true : false,
        'email' => $user->email ?? null,
        'db_connection' => config('database.default'),
        'db_name' => config('database.connections.' . config('database.default') . '.database')
    ]);
});
