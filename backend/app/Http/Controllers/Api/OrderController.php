<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\OrderResource;
use App\Models\Category;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class OrderController extends Controller
{
    // Checkout keranjang atau pembelian langsung menjadi pesanan
    public function checkout(Request $request)
    {
        // Terima hanya kode metode pembayaran yang sesuai dengan ENUM pada database.
        $validated = $request->validate([
            'payment_method' => 'required|in:qris,transfer_bank',
            'recipient_name' => 'required|string|max:150',
            'shipping_address' => 'required|string',
            // Nomor wajib berupa teks berisi 8-15 digit dan boleh diawali tanda +.
            'phone_number' => ['required', 'string', 'max:25', 'regex:/^\+?[0-9]{8,15}$/'],
            // Catatan pesanan bersifat opsional dan harus berupa teks jika diisi.
            'notes' => 'nullable|string',
            'items' => 'nullable|array|min:1',
            'items.*.product_id' => 'required_with:items|integer|exists:products,id',
            'items.*.quantity' => 'required_with:items|integer|min:1',
            'cart_item_ids' => 'sometimes|required|array|min:1|prohibits:items',
            'cart_item_ids.*' => 'required|integer|distinct',
        ]);

        try {
            $order = DB::transaction(function () use ($request, $validated) {
                $directItems = $validated['items'] ?? null;
                $isDirectCheckout = is_array($directItems) && count($directItems) > 0;

                $lineItems = [];

                if ($isDirectCheckout) {
                    foreach ($directItems as $entry) {
                        $productId = (int) $entry['product_id'];
                        $qty = (int) $entry['quantity'];
                        $lineItems[$productId] = ($lineItems[$productId] ?? 0) + $qty;
                    }
                } else {
                    // Mengambil cart user beserta produk
                    $carts = $request->user()
                        ->carts()
                        ->when(isset($validated['cart_item_ids']), fn ($query) => $query->whereIn('id', $validated['cart_item_ids']))
                        ->with('product')
                        ->lockForUpdate()
                        ->get();

                    if ($carts->isEmpty()) {
                        abort(422, 'Keranjang belanja kosong.');
                    }
                    if (isset($validated['cart_item_ids']) && $carts->count() !== count($validated['cart_item_ids'])) {
                        abort(422, 'Pilihan keranjang berubah. Silakan pilih produk kembali di keranjang.');
                    }

                    foreach ($carts as $cart) {
                        $lineItems[(int) $cart->product_id] = (int) $cart->quantity;
                    }
                }

                $totalPrice = 0;
                $lockedProducts = [];

                // Memastikan stok dan produk masih tersedia
                foreach ($lineItems as $productId => $quantity) {
                    $product = Product::where('is_active', true)
                        ->whereKey($productId)
                        ->lockForUpdate()
                        ->first();

                    if (!$product) {
                        abort(422, 'Salah satu produk tidak tersedia.');
                    }

                    if ($product->stock < $quantity) {
                        abort(422, 'Stok salah satu produk tidak mencukupi.');
                    }

                    $lockedProducts[$productId] = $product;
                    $totalPrice += $product->price * $quantity;
                }

                // Membuat pesanan
                $order = Order::create([
                    'user_id' => $request->user()->id,
                    'order_number' => 'ORD-' . now()->format('Ymd') . '-' . Str::upper(Str::random(8)),
                    'total_price' => $totalPrice,
                    'status' => 'pending',
                    'payment_method' => $validated['payment_method'],
                    'recipient_name' => $validated['recipient_name'],
                    'shipping_address' => $validated['shipping_address'],
                    // Simpan nomor sebagai teks agar awalan 0 atau +62 tidak hilang.
                    'phone_number' => $validated['phone_number'],
                    // Simpan NULL jika pengguna tidak mengirimkan catatan.
                    'notes' => $validated['notes'] ?? null,
                ]);

                // Membuat detail pesanan dan mengurangi stok
                foreach ($lineItems as $productId => $quantity) {
                    $product = $lockedProducts[$productId];

                    $order->items()->create([
                        'product_id' => $product->id,
                        'quantity' => $quantity,
                        'price' => $product->price,
                    ]);

                    // Mengurangi stok produk
                    $product->decrement('stock', $quantity);
                }

                // Kosongkan keranjang hanya jika checkout berasal dari keranjang
                if (!$isDirectCheckout) {
                    $request->user()->carts()->whereIn('id', $carts->modelKeys())->delete();
                }

                return $order;
            });

            $order->load('items.product.category');

            return response()->json([
                'message' => 'Checkout berhasil.',
                'data' => new OrderResource($order),
            ], 201);

        } catch (\Illuminate\Http\Exceptions\HttpResponseException $e) {
            throw $e;
        } catch (\Symfony\Component\HttpKernel\Exception\HttpExceptionInterface $e) {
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

    public function cancel(Request $request, $id)
    {
        $order = DB::transaction(function () use ($request, $id) {
            $order = $request->user()->orders()->lockForUpdate()->findOrFail($id);
            abort_unless($order->status === 'pending', 422, 'Hanya pesanan berstatus Menunggu yang dapat dibatalkan.');
            $this->restorePendingOrderStock($order);
            $order->update(['status' => 'cancelled']);
            return $order;
        });
        $order->load('items.product.category');
        return response()->json([
            'message' => 'Pesanan berhasil dibatalkan.',
            'data' => new OrderResource($order),
        ]);
    }

    private function restorePendingOrderStock(Order $order): void
    {
        // Urutan produk konsisten; stok dan status dipulihkan dalam transaksi yang sama.
        $items = $order->items()->orderBy('product_id')->get()->groupBy('product_id');
        foreach ($items as $productId => $lines) {
            Product::whereKey($productId)->increment('stock', (int) $lines->sum('quantity'));
        }
    }

    // Menampilkan statistik penjualan dan ringkasan toko untuk admin
    public function adminStats()
    {
        $totalRevenue = (float) Order::where('status', '!=', 'cancelled')->sum('total_price');
        $paidRevenue = (float) Order::whereIn('status', ['paid', 'shipped', 'completed'])->sum('total_price');

        $statusCounts = Order::select('status', DB::raw('COUNT(*) as total'))
            ->groupBy('status')
            ->pluck('total', 'status')
            ->all();

        $ordersByStatus = [
            'pending' => (int) ($statusCounts['pending'] ?? 0),
            'paid' => (int) ($statusCounts['paid'] ?? 0),
            'shipped' => (int) ($statusCounts['shipped'] ?? 0),
            'completed' => (int) ($statusCounts['completed'] ?? 0),
            'cancelled' => (int) ($statusCounts['cancelled'] ?? 0),
        ];

        $totalOrders = array_sum($ordersByStatus);

        // Tren pendapatan 7 hari terakhir
        $startDate = now()->subDays(6)->startOfDay();
        $rawDaily = Order::where('created_at', '>=', $startDate)
            ->where('status', '!=', 'cancelled')
            ->select(
                DB::raw('DATE(created_at) as date'),
                DB::raw('COUNT(*) as orders_count'),
                DB::raw('SUM(total_price) as revenue')
            )
            ->groupBy('date')
            ->get()
            ->keyBy('date');

        $dailyRevenue = [];
        for ($i = 6; $i >= 0; $i--) {
            $day = now()->subDays($i);
            $dateKey = $day->format('Y-m-d');
            $entry = $rawDaily->get($dateKey);
            $dailyRevenue[] = [
                'date' => $dateKey,
                'label' => $day->locale('id')->isoFormat('ddd'),
                'orders' => $entry ? (int) $entry->orders_count : 0,
                'revenue' => $entry ? (float) $entry->revenue : 0,
            ];
        }

        // 5 produk terlaris (non-cancelled)
        $topSelling = OrderItem::query()
            ->join('orders', 'order_items.order_id', '=', 'orders.id')
            ->join('products', 'order_items.product_id', '=', 'products.id')
            ->where('orders.status', '!=', 'cancelled')
            ->select(
                'products.id',
                'products.name',
                'products.brand',
                'products.image',
                'products.stock',
                DB::raw('SUM(order_items.quantity) as total_sold'),
                DB::raw('SUM(order_items.quantity * order_items.price) as total_revenue')
            )
            ->groupBy('products.id', 'products.name', 'products.brand', 'products.image', 'products.stock')
            ->orderByDesc('total_sold')
            ->limit(5)
            ->get()
            ->map(function ($row) {
                return [
                    'id' => (int) $row->id,
                    'name' => $row->name,
                    'brand' => $row->brand,
                    'image' => Product::resolveImageUrl($row->image),
                    'stock' => (int) $row->stock,
                    'total_sold' => (int) $row->total_sold,
                    'total_revenue' => (float) $row->total_revenue,
                ];
            })
            ->values();

        // Produk stok menipis (<= 5)
        $lowStockItems = Product::with('category')
            ->where('stock', '<=', 5)
            ->orderBy('stock')
            ->limit(6)
            ->get(['id', 'category_id', 'name', 'brand', 'stock', 'is_active', 'image'])
            ->map(function ($product) {
                return [
                    'id' => $product->id,
                    'name' => $product->name,
                    'brand' => $product->brand,
                    'category' => $product->category?->name,
                    'stock' => (int) $product->stock,
                    'is_active' => (bool) $product->is_active,
                    'image' => Product::resolveImageUrl($product->image),
                ];
            })
            ->values();

        $recentOrders = Order::with(['user', 'items.product.category'])
            ->latest()
            ->limit(5)
            ->get();

        return response()->json([
            'data' => [
                'total_revenue' => $totalRevenue,
                'paid_revenue' => $paidRevenue,
                'total_orders' => $totalOrders,
                'orders_by_status' => $ordersByStatus,
                'total_products' => Product::count(),
                'active_products' => Product::where('is_active', true)->count(),
                'low_stock_count' => Product::where('stock', '<=', 5)->count(),
                'out_of_stock_count' => Product::where('stock', '<=', 0)->count(),
                'total_categories' => Category::count(),
                'total_customers' => User::where('role', 'user')->count(),
                'daily_revenue' => $dailyRevenue,
                'top_selling_products' => $topSelling,
                'low_stock_items' => $lowStockItems,
                'recent_orders' => OrderResource::collection($recentOrders),
            ],
        ]);
    }

    // Menampilkan seluruh pesanan untuk admin
    public function adminIndex(Request $request)
    {
        $query = Order::with(['user', 'items.product.category'])->latest();

        if ($request->filled('status') && in_array($request->status, ['pending', 'paid', 'shipped', 'completed', 'cancelled'], true)) {
            $query->where('status', $request->status);
        }

        $orders = $query->paginate(10);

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

        $order = DB::transaction(function () use ($id, $validated) {
            $order = Order::lockForUpdate()->findOrFail($id);
            abort_if($order->status === 'cancelled', 422, 'Pesanan yang dibatalkan tidak dapat diubah.');
            if ($validated['status'] === 'cancelled' && $order->status === 'pending') {
                $this->restorePendingOrderStock($order);
            }
            $order->update($validated);
            return $order;
        });

        $order->load('items.product.category');

        return response()->json([
            'message' => 'Status pesanan berhasil diperbarui.',
            'data' => new OrderResource($order),
        ]);
    }
}
