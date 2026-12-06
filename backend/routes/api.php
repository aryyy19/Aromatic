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
Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/categories/{id}', [CategoryController::class, 'show']);

// Produk
Route::get('/products', [ProductController::class, 'index']);
Route::get('/products/{id}', [ProductController::class, 'show']);

// FAQ
Route::get('/faqs', [FaqController::class, 'index']);
Route::get('/faqs/{id}', [FaqController::class, 'show']);

// Chatbot
Route::post('/chatbot', [ChatbotController::class, 'chat']);

// Rekomendasi AI perbandingan produk (Gemini hemat token)
Route::post('/compare/recommend', [CompareAiController::class, 'recommend']);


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

    // Fitur belanja khusus pelanggan (ditolak untuk akun admin)
    Route::middleware('customer')->group(function () {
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
    });

});


/*
|--------------------------------------------------------------------------
| ADMIN ROUTES
|--------------------------------------------------------------------------
| Endpoint khusus admin.
*/

Route::middleware(['auth:sanctum', 'admin'])->prefix('admin')->group(function () {

    // Statistik penjualan & ringkasan dashboard
    Route::get('/stats', [OrderController::class, 'adminStats']);

    // Mengelola kategori
    Route::get('/categories', [CategoryController::class, 'index']);
    Route::post('/categories', [CategoryController::class, 'store']);
    Route::put('/categories/{id}', [CategoryController::class, 'update']);
    Route::delete('/categories/{id}', [CategoryController::class, 'destroy']);

    // Mengelola produk
    Route::get('/products', [ProductController::class, 'adminIndex']);
    Route::get('/products/{id}', [ProductController::class, 'adminShow']);
    Route::post('/products/generate-description', [CompareAiController::class, 'generateProductDescription']);
    Route::post('/products', [ProductController::class, 'store']);
    Route::put('/products/{id}', [ProductController::class, 'update']);
    Route::delete('/products/{id}', [ProductController::class, 'destroy']);

    // Mengelola pesanan
    Route::get('/orders', [OrderController::class, 'adminIndex']);
    Route::get('/orders/{id}', [OrderController::class, 'adminShow']);
    Route::patch('/orders/{id}/status', [OrderController::class, 'updateStatus']);

});
