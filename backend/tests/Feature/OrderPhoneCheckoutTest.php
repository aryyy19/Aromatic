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

class OrderPhoneCheckoutTest extends TestCase
{
    // Seluruh data sementara di-rollback tanpa menghapus atau mereset tabel.
    use DatabaseTransactions;

    // Buat pelanggan dan produk khusus pengujian agar data asli tidak disentuh.
    private function prepareCheckout(): array
    {
        $user = User::factory()->create(['role' => 'user']);
        $category = Category::create(['name' => 'Kategori Uji Telepon ' . Str::uuid()]);
        $product = Product::create([
            'category_id' => $category->id,
            'name' => 'Parfum Uji Telepon ' . Str::uuid(),
            'brand' => 'Brand Pengujian',
            'target_gender' => 'unisex', 'fragrance_type' => 'Eau de Parfum',
            
            'description' => 'Produk sementara untuk menguji nomor telepon pesanan.',
            'price' => 150000,
            'stock' => 10,
            'is_active' => true,
        ]);
        Sanctum::actingAs($user);

        return [$user, $product];
    }

    // Periksa nomor tersimpan utuh pada checkout keranjang dan beli langsung.
    private function assertCheckoutPhone(string $phoneNumber, bool $direct): void
    {
        [$user, $product] = $this->prepareCheckout();
        $payload = [
            'payment_method' => $direct ? 'qris' : 'transfer_bank',
            'recipient_name' => 'Penerima Uji',
            'shipping_address' => 'Alamat pengujian nomor telepon.',
            'phone_number' => $phoneNumber,
            'notes' => 'Catatan pengujian nomor telepon.',
        ];
        if ($direct) {
            $payload['items'] = [['product_id' => $product->id, 'quantity' => 2]];
        } else {
            $user->carts()->create(['product_id' => $product->id, 'quantity' => 2]);
        }

        $response = $this->postJson('/api/checkout', $payload);
        $response->assertCreated()
            ->assertJsonPath('data.phone_number', $phoneNumber)
            ->assertJsonPath('data.notes', $payload['notes'])
            ->assertJsonPath('data.payment_method', $payload['payment_method']);
        $orderId = $response->json('data.id');
        $this->assertDatabaseHas('orders', [
            'id' => $orderId,
            'user_id' => $user->id,
            'phone_number' => $phoneNumber,
            'total_price' => '300000.00',
        ]);
        $this->assertSame($phoneNumber, Order::findOrFail($orderId)->phone_number);
        $this->assertSame(8, $product->fresh()->stock);
        $this->assertSame(0, $user->carts()->count());

        // Pelanggan dapat membaca nomor pada detail dan riwayat pesanan.
        $this->getJson('/api/orders/' . $orderId)
            ->assertOk()->assertJsonPath('data.phone_number', $phoneNumber);
        $this->getJson('/api/orders')
            ->assertOk()->assertJsonFragment(['id' => $orderId, 'phone_number' => $phoneNumber]);

        // Admin menerima field yang sama tanpa mengubah isi nomor.
        Sanctum::actingAs(User::factory()->create(['role' => 'admin']));
        $this->getJson('/api/admin/orders/' . $orderId)
            ->assertOk()->assertJsonPath('data.phone_number', $phoneNumber);
        $this->getJson('/api/admin/orders')
            ->assertOk()->assertJsonFragment(['id' => $orderId, 'phone_number' => $phoneNumber]);
    }

    // Awalan nol tetap tersimpan untuk kedua alur checkout.
    public function test_local_phone_number_is_preserved(): void
    {
        foreach ([true, false] as $direct) {
            $this->assertCheckoutPhone('081234567890', $direct);
        }
    }

    // Awalan internasional +62 tetap tersimpan untuk kedua alur checkout.
    public function test_international_phone_number_is_preserved(): void
    {
        foreach ([true, false] as $direct) {
            $this->assertCheckoutPhone('+6281234567890', $direct);
        }
    }

    // Batas bawah dan atas jumlah digit sesuai aturan backend.
    public function test_phone_length_boundaries_are_accepted(): void
    {
        $this->assertCheckoutPhone('08123456', false);
        $this->assertCheckoutPhone('+123456789012345', true);
    }

    // Nomor tidak valid ditolak dengan 422 tanpa memengaruhi pesanan, stok, atau keranjang.
    public function test_invalid_or_missing_phone_number_is_rejected(): void
    {
        [$user, $product] = $this->prepareCheckout();
        $cart = $user->carts()->create(['product_id' => $product->id, 'quantity' => 2]);
        $orderCount = Order::count();
        $inputs = [
            [],
            ['phone_number' => null],
            ['phone_number' => ''],
            ['phone_number' => '   '],
            ['phone_number' => 'abc'],
            ['phone_number' => '0812345'],
            ['phone_number' => '1234567890123456'],
            ['phone_number' => '0812 34567890'],
            ['phone_number' => '0812-34567890'],
            ['phone_number' => '++6281234567890'],
            ['phone_number' => 81234567890],
            ['phone_number' => ['081234567890']],
        ];
        foreach ($inputs as $input) {
            foreach ([true, false] as $direct) {
                $payload = array_merge([
                    'payment_method' => 'qris',
                    'shipping_address' => 'Alamat pengujian.',
                ], $input);
                if ($direct) {
                    $payload['items'] = [['product_id' => $product->id, 'quantity' => 2]];
                }
                $this->postJson('/api/checkout', $payload)
                    ->assertUnprocessable()->assertJsonValidationErrors('phone_number');
            }
        }
        $this->assertSame($orderCount, Order::count());
        $this->assertSame(10, $product->fresh()->stock);
        $this->assertDatabaseHas('carts', ['id' => $cart->id, 'quantity' => 2]);
    }

    // Pesanan lama boleh memiliki nomor NULL dan tetap terbaca tanpa perubahan data.
    public function test_existing_order_with_null_phone_remains_readable(): void
    {
        [$user, $product] = $this->prepareCheckout();
        $order = $user->orders()->create([
            'order_number' => 'PHONE-' . Str::upper(Str::random(12)),
            'total_price' => 150000,
            'status' => 'completed',
            'payment_method' => 'qris',
            'shipping_address' => 'Alamat pesanan tersimpan.',
        ]);
        $order->items()->create(['product_id' => $product->id, 'quantity' => 1, 'price' => 150000]);
        $originalAttributes = $order->fresh()->getAttributes();
        $this->getJson('/api/orders/' . $order->id)
            ->assertOk()->assertJsonStructure(['data' => ['phone_number']])->assertJsonPath('data.phone_number', null);
        $this->getJson('/api/orders')
            ->assertOk()->assertJsonFragment(['id' => $order->id, 'phone_number' => null]);
        Sanctum::actingAs(User::factory()->create(['role' => 'admin']));
        $this->getJson('/api/admin/orders/' . $order->id)
            ->assertOk()->assertJsonStructure(['data' => ['phone_number']])->assertJsonPath('data.phone_number', null);
        $this->getJson('/api/admin/orders')
            ->assertOk()->assertJsonFragment(['id' => $order->id, 'phone_number' => null]);
        $this->assertSame($originalAttributes, $order->fresh()->getAttributes());
    }
}
