<?php

use Illuminate\Support\Facades\Route;

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\CartController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\FaqController;
use App\Http\Controllers\Api\ChatbotController;
use App\Http\Controllers\Api\CompareAiController;


/*
|--------------------------------------------------------------------------
| PUBLIC ROUTES
|--------------------------------------------------------------------------
| Endpoint yang dapat diakses tanpa login.
*/

// Autentikasi
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Kategori
Route::apiResource('categories', CategoryController::class)
    ->parameters(['categories' => 'id'])->only(['index', 'show']);

// Produk
Route::get('/product-images/{path}', [ProductController::class, 'image'])
    ->where('path', 'products/.*');
Route::apiResource('products', ProductController::class)
    ->parameters(['products' => 'id'])->only(['index', 'show']);

// FAQ
Route::apiResource('faqs', FaqController::class)
    ->parameters(['faqs' => 'id'])->only(['index', 'show']);



/*
|--------------------------------------------------------------------------
| AUTHENTICATED USER ROUTES
|--------------------------------------------------------------------------
| Endpoint yang hanya dapat diakses setelah login.
*/

Route::middleware('auth:sanctum')->group(function () {

    // Autentikasi pengguna
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);
    Route::patch('/user/profile', [AuthController::class, 'updateProfile']);
    Route::put('/user/password', [AuthController::class, 'updatePassword'])->middleware('throttle:6,1');

    // Fitur belanja khusus pelanggan (ditolak untuk akun admin)
    Route::middleware('customer')->group(function () {
        // Chat dan perbandingan hanya tersedia untuk pelanggan yang sudah login.
        Route::post('/chatbot', [ChatbotController::class, 'chat'])->middleware('throttle:20,1');
        Route::post('/compare/recommend', [CompareAiController::class, 'recommend']);
        // Keranjang belanja
        Route::get('/cart', [CartController::class, 'index']);
        Route::post('/cart', [CartController::class, 'store']);
        Route::put('/cart/{id}', [CartController::class, 'update']);
        Route::delete('/cart/{id}', [CartController::class, 'destroy']);
        Route::delete('/cart', [CartController::class, 'clear']);

        // Checkout
        Route::post('/checkout', [OrderController::class, 'checkout']);

        // Riwayat pesanan pengguna
        Route::get('/orders', [OrderController::class, 'index']);
        Route::get('/orders/{id}', [OrderController::class, 'show']);
        Route::patch('/orders/{id}/cancel', [OrderController::class, 'cancel']);
    });

});


/*
|--------------------------------------------------------------------------
| ADMIN ROUTES
|--------------------------------------------------------------------------
| Endpoint khusus admin.
*/

Route::middleware(['auth:sanctum', 'admin'])->prefix('admin')->name('admin.')->group(function () {

    // Statistik penjualan & ringkasan dashboard
    Route::get('/stats', [OrderController::class, 'adminStats'])->name('adminStats');

    // Mengelola kategori
    Route::apiResource('categories', CategoryController::class)
        ->parameters(['categories' => 'id'])->except(['show']);

    // Mengelola produk
    Route::get('/products', [ProductController::class, 'adminIndex'])->name('products.adminIndex');
    Route::get('/products/{id}', [ProductController::class, 'adminShow'])->name('products.adminShow');
    Route::post('/products/generate-description', [CompareAiController::class, 'generateProductDescription'])->name('products.generateProductDescription');
    Route::apiResource('products', ProductController::class)
        ->parameters(['products' => 'id'])->only(['store', 'update', 'destroy']);

    // Mengelola pesanan
    Route::get('/orders', [OrderController::class, 'adminIndex'])->name('orders.adminIndex');
    Route::get('/orders/{id}', [OrderController::class, 'adminShow'])->name('orders.adminShow');
    Route::patch('/orders/{id}/status', [OrderController::class, 'updateStatus'])->name('orders.updateStatus');

});
