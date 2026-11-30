<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CartResource;
use App\Models\Cart;
use App\Models\Product;
use Illuminate\Http\Request;

class CartController extends Controller
{
    // Menampilkan keranjang pengguna yang sedang login
    public function index(Request $request)
    {
        $carts = $request->user()
            ->carts()
            ->with('product.category')
            ->latest()
            ->get();

        return CartResource::collection($carts);
    }

    // Menambahkan produk ke keranjang
    public function store(Request $request)
    {
        $validated = $request->validate([
            'product_id' => 'required|exists:products,id',
            'quantity' => 'required|integer|min:1',
        ]);

        $product = Product::where('is_active', true)
            ->findOrFail($validated['product_id']);

        // Memastikan produk tersedia
        if ($product->stock < $validated['quantity']) {
            return response()->json([
                'message' => 'Stok produk tidak mencukupi.',
            ], 422);
        }

        $cart = Cart::firstOrNew([
            'user_id' => $request->user()->id,
            'product_id' => $product->id,
        ]);

        // Jika produk sudah ada, jumlahnya ditambahkan
        $newQuantity = $cart->exists
            ? $cart->quantity + $validated['quantity']
            : $validated['quantity'];

        // Memastikan jumlah keranjang tidak melebihi stok
        if ($newQuantity > $product->stock) {
            return response()->json([
                'message' => 'Jumlah produk di keranjang melebihi stok.',
            ], 422);
        }

        $cart->quantity = $newQuantity;
        $cart->save();

        $cart->load('product.category');

        return response()->json([
            'message' => 'Produk berhasil ditambahkan ke keranjang.',
            'data' => new CartResource($cart),
        ], 201);
    }

    // Mengubah jumlah produk dalam keranjang
    public function update(Request $request, $id)
    {
        $validated = $request->validate([
            'quantity' => 'required|integer|min:1',
        ]);

        // Mengambil cart milik pengguna yang sedang login
        $cart = $request->user()
            ->carts()
            ->with('product')
            ->findOrFail($id);

        // Memastikan produk masih aktif
        if (!$cart->product->is_active) {
            return response()->json([
                'message' => 'Produk tidak tersedia.',
            ], 422);
        }

        // Memastikan jumlah tidak melebihi stok
        if ($validated['quantity'] > $cart->product->stock) {
            return response()->json([
                'message' => 'Jumlah produk melebihi stok yang tersedia.',
            ], 422);
        }

        $cart->update($validated);

        $cart->load('product.category');

        return response()->json([
            'message' => 'Keranjang berhasil diperbarui.',
            'data' => new CartResource($cart),
        ]);
    }

    // Menghapus satu produk dari keranjang
    public function destroy(Request $request, $id)
    {
        $cart = $request->user()
            ->carts()
            ->findOrFail($id);

        $cart->delete();

        return response()->json([
            'message' => 'Produk berhasil dihapus dari keranjang.',
        ]);
    }

    // Mengosongkan seluruh keranjang pengguna
    public function clear(Request $request)
    {
        $request->user()->carts()->delete();

        return response()->json([
            'message' => 'Keranjang berhasil dikosongkan.',
        ]);
    }
}
