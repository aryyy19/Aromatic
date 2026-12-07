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

class OrderNotesCheckoutTest extends TestCase
{
    // Rollback semua data sementara tanpa menjalankan ulang migration atau mereset tabel.
    use DatabaseTransactions;

    // Buat pelanggan dan produk khusus pengujian, terpisah dari data pengguna.
    private function prepareCheckout(): array
    {
        $user = User::factory()->create(['role' => 'user']);
        $category = Category::create(['name' => 'Kategori Uji Catatan ' . Str::uuid()]);
        $product = Product::create([
            'category_id' => $category->id,
            'name' => 'Parfum Uji Catatan ' . Str::uuid(),
            'brand' => 'Brand Pengujian',
            'target_gender' => 'unisex', 'fragrance_type' => 'Eau de Parfum',
            
            'description' => 'Produk sementara untuk pengujian catatan pesanan.',
            'price' => 150000,
            'stock' => 10,
            'is_active' => true,
        ]);
        Sanctum::actingAs($user);

        return [$user, $product];
    }

    // Periksa catatan melalui checkout, database, detail, dan riwayat pesanan.
    private function assertCheckoutNotes(array $notesInput, ?string $expectedNotes, bool $direct): void
    {
        [$user, $product] = $this->prepareCheckout();
        $payload = array_merge([
            'payment_method' => $direct ? 'qris' : 'transfer_bank',
            'recipient_name' => 'Penerima Uji',
            'shipping_address' => 'Alamat pengujian catatan pesanan.',
            'phone_number' => '081234567890',
        ], $notesInput);

        if ($direct) {
            $payload['items'] = [['product_id' => $product->id, 'quantity' => 2]];
        } else {
            $user->carts()->create(['product_id' => $product->id, 'quantity' => 2]);
        }

        $response = $this->postJson('/api/checkout', $payload);
        $response->assertCreated()
            ->assertJsonStructure(['data' => ['id', 'notes']])
            ->assertJsonPath('data.notes', $expectedNotes);

        $orderId = $response->json('data.id');
        $this->assertDatabaseHas('orders', [
            'id' => $orderId,
            'user_id' => $user->id,
            'notes' => $expectedNotes,
            'shipping_address' => $payload['shipping_address'],
            'payment_method' => $payload['payment_method'],
            'total_price' => '300000.00',
        ]);
        $this->assertSame(8, $product->fresh()->stock);
        $this->assertSame(0, $user->carts()->count());

        $this->getJson('/api/orders/' . $orderId)
            ->assertOk()->assertJsonPath('data.notes', $expectedNotes);
        $this->getJson('/api/orders')
            ->assertOk()->assertJsonFragment(['id' => $orderId, 'notes' => $expectedNotes]);
    }

    // Teks catatan tersimpan untuk pembelian langsung dan checkout keranjang.
    public function test_text_notes_are_saved_and_returned(): void
    {
        $notes = "Pesanan untuk hadiah.\nPisahkan kemasan setiap parfum.";
        foreach ([true, false] as $direct) {
            $this->assertCheckoutNotes(['notes' => $notes], $notes, $direct);
        }
    }

    // Permintaan lama yang tidak mengirim notes tetap dapat checkout.
    public function test_checkout_without_notes_saves_null(): void
    {
        foreach ([true, false] as $direct) {
            $this->assertCheckoutNotes([], null, $direct);
        }
    }

    // Nilai NULL diterima karena catatan merupakan field opsional.
    public function test_null_notes_are_accepted(): void
    {
        foreach ([true, false] as $direct) {
            $this->assertCheckoutNotes(['notes' => null], null, $direct);
        }
    }

    // Middleware Laravel mengubah teks kosong atau spasi menjadi NULL.
    public function test_empty_notes_are_normalized_to_null(): void
    {
        foreach (['', '   '] as $notes) {
            foreach ([true, false] as $direct) {
                $this->assertCheckoutNotes(['notes' => $notes], null, $direct);
            }
        }
    }

    // Catatan selain teks ditolak tanpa mengubah pesanan, keranjang, atau stok.
    public function test_non_string_notes_are_rejected(): void
    {
        [$user, $product] = $this->prepareCheckout();
        $cart = $user->carts()->create(['product_id' => $product->id, 'quantity' => 2]);
        $orderCount = Order::count();

        foreach ([123, true, ['catatan'], ['text' => 'catatan']] as $notes) {
            foreach ([true, false] as $direct) {
                $payload = [
                    'payment_method' => $direct ? 'qris' : 'transfer_bank',
                    'shipping_address' => 'Alamat pengujian.',
                    'phone_number' => '081234567890',
                    'notes' => $notes,
                ];
                if ($direct) {
                    $payload['items'] = [['product_id' => $product->id, 'quantity' => 2]];
                }
                $this->postJson('/api/checkout', $payload)
                    ->assertUnprocessable()->assertJsonValidationErrors('notes');
            }
        }

        $this->assertSame($orderCount, Order::count());
        $this->assertSame(10, $product->fresh()->stock);
        $this->assertDatabaseHas('carts', ['id' => $cart->id, 'quantity' => 2]);
    }

    // Pesanan tanpa catatan tetap terbaca oleh pelanggan dan admin tanpa perubahan data.
    public function test_existing_order_without_notes_remains_readable(): void
    {
        [$user, $product] = $this->prepareCheckout();
        $order = $user->orders()->create([
            'order_number' => 'NOTES-' . Str::upper(Str::random(12)),
            'total_price' => 150000,
            'status' => 'completed',
            'payment_method' => 'qris',
            'shipping_address' => 'Alamat pesanan tersimpan.',
        ]);
        $order->items()->create(['product_id' => $product->id, 'quantity' => 1, 'price' => 150000]);
        $originalAttributes = $order->fresh()->getAttributes();

        $this->getJson('/api/orders/' . $order->id)
            ->assertOk()->assertJsonStructure(['data' => ['notes']])->assertJsonPath('data.notes', null);
        $this->getJson('/api/orders')
            ->assertOk()->assertJsonFragment(['id' => $order->id, 'notes' => null]);

        // Resource yang sama mengembalikan catatan pada endpoint admin.
        Sanctum::actingAs(User::factory()->create(['role' => 'admin']));
        $this->getJson('/api/admin/orders/' . $order->id)
            ->assertOk()->assertJsonStructure(['data' => ['notes']])->assertJsonPath('data.notes', null);
        $this->getJson('/api/admin/orders')
            ->assertOk()->assertJsonFragment(['id' => $order->id, 'notes' => null]);
        $this->assertSame($originalAttributes, $order->fresh()->getAttributes());

        // Catatan berisi teks juga harus muncul pada respons admin.
        $order->update(['notes' => 'Catatan pesanan untuk admin.']);
        $this->getJson('/api/admin/orders/' . $order->id)
            ->assertOk()->assertJsonPath('data.notes', 'Catatan pesanan untuk admin.');
        $this->getJson('/api/admin/orders')
            ->assertOk()->assertJsonFragment(['id' => $order->id, 'notes' => 'Catatan pesanan untuk admin.']);

        // Pastikan pengisian catatan pada fixture tidak mengubah atribut pesanan lainnya.
        $updatedAttributes = $order->fresh()->getAttributes();
        unset($originalAttributes['notes'], $originalAttributes['updated_at']);
        unset($updatedAttributes['notes'], $updatedAttributes['updated_at']);
        $this->assertSame($originalAttributes, $updatedAttributes);
    }
}
