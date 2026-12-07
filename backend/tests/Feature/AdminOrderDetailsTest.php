<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Str;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminOrderDetailsTest extends TestCase
{
    use DatabaseTransactions;

    public function test_admin_details_include_order_and_item_data_without_using_current_product_price(): void
    {
        $buyer = User::factory()->create(['role' => 'user']);
        $category = Category::create(['name' => 'Uji detail pesanan ' . Str::uuid()]);
        $products = collect([150000, 75000])->map(fn ($price) => Product::create([
            'category_id' => $category->id, 'name' => 'Uji pesanan ' . Str::uuid(),
            'brand' => 'Merek Uji', 'target_gender' => 'unisex', 'fragrance_type' => 'Eau de Parfum', 
            'description' => 'Deskripsi uji.', 'price' => $price, 'stock' => 10, 'is_active' => true,
        ]));
        $order = $buyer->orders()->create([
            'order_number' => 'TEST-' . Str::upper(Str::random(12)), 'total_price' => 375000,
            'status' => 'pending', 'payment_method' => 'qris', 'recipient_name' => 'Penerima berbeda',
            'phone_number' => '081234567890', 'shipping_address' => 'Alamat penerima uji', 'notes' => 'Titip di resepsionis',
        ]);
        $order->items()->create(['product_id' => $products[0]->id, 'quantity' => 2, 'price' => 150000]);
        $order->items()->create(['product_id' => $products[1]->id, 'quantity' => 1, 'price' => 75000]);
        $products[0]->update(['price' => 999000]);
        Sanctum::actingAs(User::factory()->create(['role' => 'admin']));

        $response = $this->getJson('/api/admin/orders/' . $order->id)->assertOk()
            ->assertJsonPath('data.user.id', $buyer->id)
            ->assertJsonPath('data.recipient_name', 'Penerima berbeda')
            ->assertJsonPath('data.phone_number', '081234567890')
            ->assertJsonPath('data.notes', 'Titip di resepsionis')
            ->assertJsonCount(2, 'data.items');
        $items = collect($response->json('data.items'))->keyBy('product.id');
        $this->assertEquals(150000, $items[$products[0]->id]['price']);
        $this->assertEquals(300000, $items[$products[0]->id]['subtotal']);
        $this->assertEquals(375000, $response->json('data.total_price'));

        $this->patchJson('/api/admin/orders/' . $order->id . '/status', ['status' => 'paid'])
            ->assertOk()->assertJsonPath('data.status', 'paid')->assertJsonCount(2, 'data.items');
        $this->assertSame('Penerima berbeda', $order->fresh()->recipient_name);
        $this->assertEquals(375000, $order->fresh()->total_price);
    }
}
