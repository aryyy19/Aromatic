<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Str;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class PaymentMethodCheckoutTest extends TestCase
{
    // Semua data pengujian dikembalikan dengan rollback, tanpa mereset database.
    use DatabaseTransactions;

    // Siapkan pelanggan dan produk khusus pengujian agar data pengguna tidak disentuh.
    private function prepareCheckout(): array
    {
        $user = User::factory()->create(['role' => 'user']);
        $category = Category::create(['name' => 'Kategori Uji Pembayaran ' . Str::uuid()]);
        $product = Product::create([
            'category_id' => $category->id,
            'name' => 'Parfum Uji Pembayaran ' . Str::uuid(),
            'brand' => 'Brand Pengujian',
            'target_gender' => 'unisex', 'fragrance_type' => 'Eau de Parfum',
            
            'description' => 'Produk sementara untuk menguji metode pembayaran.',
            'price' => 150000,
            'stock' => 10,
            'is_active' => true,
        ]);

        Sanctum::actingAs($user);

        return [$user, $product];
    }

    // Periksa checkout, penyimpanan ENUM, stok, dan respons riwayat untuk satu skenario.
    private function assertSuccessfulCheckout(string $paymentMethod, bool $direct): void
    {
        [$user, $product] = $this->prepareCheckout();
        $payload = [
            'payment_method' => $paymentMethod,
            'recipient_name' => 'Penerima Uji',
            'shipping_address' => 'Alamat sementara untuk pengujian checkout.',
            'phone_number' => '081234567890',
        ];

        if ($direct) {
            $payload['items'] = [['product_id' => $product->id, 'quantity' => 2]];
        } else {
            $user->carts()->create(['product_id' => $product->id, 'quantity' => 2]);
        }

        $response = $this->postJson('/api/checkout', $payload);
        $response->assertCreated()
            ->assertJsonPath('data.payment_method', $paymentMethod)
            ->assertJsonPath('data.status', 'pending');

        $orderId = $response->json('data.id');
        $this->assertDatabaseHas('orders', [
            'id' => $orderId,
            'user_id' => $user->id,
            'payment_method' => $paymentMethod,
            'total_price' => '300000.00',
        ]);
        $this->assertDatabaseHas('order_items', [
            'order_id' => $orderId,
            'product_id' => $product->id,
            'quantity' => 2,
            'price' => '150000.00',
        ]);
        $this->assertSame(8, $product->fresh()->stock);
        $this->assertSame(0, $user->carts()->count());

        // Nilai pembayaran tetap dikembalikan pada detail dan riwayat pesanan.
        $this->getJson('/api/orders/' . $orderId)
            ->assertOk()
            ->assertJsonPath('data.payment_method', $paymentMethod);
        $this->getJson('/api/orders')
            ->assertOk()
            ->assertJsonFragment(['id' => $orderId, 'payment_method' => $paymentMethod]);
    }

    // QRIS berhasil pada checkout dari keranjang.
    public function test_qris_cart_checkout_saves_payment_method(): void
    {
        $this->assertSuccessfulCheckout('qris', false);
    }

    // Transfer bank berhasil pada checkout dari keranjang.
    public function test_transfer_bank_cart_checkout_saves_payment_method(): void
    {
        $this->assertSuccessfulCheckout('transfer_bank', false);
    }

    // QRIS berhasil pada pembelian langsung.
    public function test_qris_direct_checkout_saves_payment_method(): void
    {
        $this->assertSuccessfulCheckout('qris', true);
    }

    // Transfer bank berhasil pada pembelian langsung.
    public function test_transfer_bank_direct_checkout_saves_payment_method(): void
    {
        $this->assertSuccessfulCheckout('transfer_bank', true);
    }

    // Tolak metode tidak valid tanpa membuat pesanan atau mengubah stok dan keranjang.
    public function test_invalid_payment_methods_are_rejected(): void
    {
        [$user, $product] = $this->prepareCheckout();
        $cart = $user->carts()->create(['product_id' => $product->id, 'quantity' => 2]);
        $orderCount = Order::count();

        foreach (['COD', 'QRIS', 'Transfer Bank', 'cash', '', null] as $paymentMethod) {
            $this->postJson('/api/checkout', [
                'payment_method' => $paymentMethod,
                'shipping_address' => 'Alamat pengujian.',
                'phone_number' => '081234567890',
            ])->assertUnprocessable()->assertJsonValidationErrors('payment_method');
        }

        // Field yang tidak dikirim juga wajib ditolak.
        $this->postJson('/api/checkout', ['shipping_address' => 'Alamat pengujian.', 'phone_number' => '081234567890'])
            ->assertUnprocessable()->assertJsonValidationErrors('payment_method');

        $this->assertSame($orderCount, Order::count());
        $this->assertSame(10, $product->fresh()->stock);
        $this->assertDatabaseHas('carts', ['id' => $cart->id, 'quantity' => 2]);
    }

    // Simulasikan pesanan tersimpan agar pembacaan riwayat tidak mengubah datanya.
    public function test_existing_order_can_be_read_without_changes(): void
    {
        [$user, $product] = $this->prepareCheckout();
        $order = $user->orders()->create([
            'order_number' => 'TEST-' . Str::upper(Str::random(12)),
            'total_price' => 150000,
            'status' => 'completed',
            'payment_method' => 'qris',
            'shipping_address' => 'Alamat pesanan tersimpan.',
            'created_at' => now()->subMonth(),
        ]);
        $order->items()->create(['product_id' => $product->id, 'quantity' => 1, 'price' => 150000]);
        $originalAttributes = $order->fresh()->getAttributes();

        $this->getJson('/api/orders/' . $order->id)
            ->assertOk()
            ->assertJsonPath('data.payment_method', 'qris')
            ->assertJsonPath('data.status', 'completed');
        $this->getJson('/api/orders')
            ->assertOk()
            ->assertJsonFragment(['order_number' => $order->order_number, 'payment_method' => 'qris']);

        $this->assertSame($originalAttributes, $order->fresh()->getAttributes());
    }
}
