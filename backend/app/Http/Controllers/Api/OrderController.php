<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class OrderController extends Controller
{
    // Checkout keranjang menjadi pesanan
    public function checkout(Request $request)
    {
        $validated = $request->validate([
            'payment_method' => 'required|string|max:50',
            'shipping_address' => 'required|string',
        ]);

        try {
            $order = DB::transaction(function () use ($request, $validated) {

                // Mengambil cart user beserta produk
                $carts = $request->user()
                    ->carts()
                    ->with('product')
                    ->lockForUpdate()
                    ->get();

                if ($carts->isEmpty()) {
                    abort(422, 'Keranjang belanja kosong.');
                }

                $totalPrice = 0;

                // Memastikan stok dan produk masih tersedia
                foreach ($carts as $cart) {
                    $product = Product::where('is_active', true)
                        ->whereKey($cart->product_id)
                        ->lockForUpdate()
                        ->first();

                    if (!$product) {
                        abort(422, 'Salah satu produk tidak tersedia.');
                    }

                    if ($product->stock < $cart->quantity) {
                        abort(422, 'Stok salah satu produk tidak mencukupi.');
                    }

                    $totalPrice += $product->price * $cart->quantity;
                }

                // Membuat pesanan
                $order = Order::create([
                    'user_id' => $request->user()->id,
                    'order_number' => 'ORD-' . now()->format('Ymd') . '-' . Str::upper(Str::random(8)),
                    'total_price' => $totalPrice,
                    'status' => 'pending',
                    'payment_method' => $validated['payment_method'],
                    'shipping_address' => $validated['shipping_address'],
                ]);

                // Membuat detail pesanan dan mengurangi stok
                foreach ($carts as $cart) {
                    $product = Product::whereKey($cart->product_id)
                        ->lockForUpdate()
                        ->firstOrFail();

                    $order->items()->create([
                        'product_id' => $product->id,
                        'quantity' => $cart->quantity,
                        'price' => $product->price,
                    ]);

                    // Mengurangi stok produk
                    $product->decrement('stock', $cart->quantity);
                }

                // Mengosongkan keranjang setelah checkout
                $request->user()->carts()->delete();

                return $order;
            });

            $order->load('items.product.category');

            return response()->json([
                'message' => 'Checkout berhasil.',
                'data' => new OrderResource($order),
            ], 201);

        } catch (\Illuminate\Http\Exceptions\HttpResponseException $e) {
            throw $e;
        } catch (\Throwable $e) {
            return response()->json([
                'message' => 'Checkout gagal.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    // Menampilkan riwayat pesanan pengguna
    public function index(Request $request)
    {
        $orders = $request->user()
            ->orders()
            ->with('items.product.category')
            ->latest()
            ->paginate(10);

        return OrderResource::collection($orders);
    }

    // Menampilkan detail pesanan milik pengguna
    public function show(Request $request, $id)
    {
        $order = $request->user()
            ->orders()
            ->with('items.product.category')
            ->findOrFail($id);

        return new OrderResource($order);
    }

    // Menampilkan seluruh pesanan untuk admin
    public function adminIndex()
    {
        $orders = Order::with(['user', 'items.product.category'])
            ->latest()
            ->paginate(10);

        return OrderResource::collection($orders);
    }

    // Menampilkan detail pesanan untuk admin
    public function adminShow($id)
    {
        $order = Order::with(['user', 'items.product.category'])
            ->findOrFail($id);

        return new OrderResource($order);
    }

    // Mengubah status pesanan oleh admin
    public function updateStatus(Request $request, $id)
    {
        $validated = $request->validate([
            'status' => 'required|in:pending,paid,shipped,completed,cancelled',
        ]);

        $order = Order::findOrFail($id);

        // Mencegah perubahan status pesanan yang sudah dibatalkan
        if ($order->status === 'cancelled') {
            return response()->json([
                'message' => 'Pesanan yang dibatalkan tidak dapat diubah.',
            ], 422);
        }

        $order->update($validated);

        $order->load('items.product.category');

        return response()->json([
            'message' => 'Status pesanan berhasil diperbarui.',
            'data' => new OrderResource($order),
        ]);
    }
}
