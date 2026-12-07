<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Str;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class SelectedCartCheckoutTest extends TestCase
{
    use DatabaseTransactions;

    private function prepareCart(): array
    {
        $user = User::factory()->create(['role' => 'user']);
        Sanctum::actingAs($user);
        $category = Category::create(['name' => 'Uji pilihan ' . Str::uuid()]);
        $products = collect([100000, 200000])->map(fn ($price) => Product::create([
            'category_id' => $category->id, 'name' => 'Uji keranjang ' . Str::uuid(),
            'brand' => 'Uji', 'target_gender' => 'unisex', 'fragrance_type' => 'Eau de Parfum', 
            'description' => 'Produk pengujian sementara.', 'price' => $price, 'stock' => 10, 'is_active' => true,
        ]));
        $carts = $products->map(fn ($product) => $user->carts()->create(['product_id' => $product->id, 'quantity' => 2]));
        return [$user, $products, $carts];
    }

    private function payload(array $extra): array
    {
        return array_merge(['recipient_name' => 'Penerima Uji', 'shipping_address' => 'Alamat Uji',
            'phone_number' => '081234567890', 'payment_method' => 'qris'], $extra);
    }

    public function test_only_selected_cart_items_are_ordered_and_removed(): void
    {
        [$user, $products, $carts] = $this->prepareCart();
        $this->postJson('/api/checkout', $this->payload(['cart_item_ids' => [$carts[0]->id]]))
            ->assertCreated()->assertJsonCount(1, 'data.items')
            ->assertJsonPath('data.recipient_name', 'Penerima Uji')
            ->assertJsonPath('data.items.0.product.id', $products[0]->id);
        $this->assertDatabaseMissing('carts', ['id' => $carts[0]->id]);
        $this->assertDatabaseHas('carts', ['id' => $carts[1]->id, 'quantity' => 2]);
        $this->assertSame(8, $products[0]->fresh()->stock);
        $this->assertSame(10, $products[1]->fresh()->stock);
        $this->assertEquals(200000, $user->orders()->first()->total_price);
    }

    public function test_foreign_cart_selection_is_rejected_without_changes(): void
    {
        [$user, $products, $carts] = $this->prepareCart();
        $other = User::factory()->create(['role' => 'user']);
        $foreign = $other->carts()->create(['product_id' => $products[1]->id, 'quantity' => 1]);
        $this->postJson('/api/checkout', $this->payload(['cart_item_ids' => [$carts[0]->id, $foreign->id]]))->assertUnprocessable();
        $this->assertSame(0, $user->orders()->count());
        $this->assertSame(2, $user->carts()->count());
        $this->assertSame(10, $products[0]->fresh()->stock);
        $this->assertDatabaseHas('carts', ['id' => $foreign->id]);
    }

    public function test_empty_selection_does_not_checkout_entire_cart(): void
    {
        [$user] = $this->prepareCart();
        $this->postJson('/api/checkout', $this->payload(['cart_item_ids' => []]))->assertUnprocessable();
        $this->assertSame(0, $user->orders()->count());
        $this->assertSame(2, $user->carts()->count());
    }

    public function test_direct_checkout_keeps_cart_items(): void
    {
        [$user, $products] = $this->prepareCart();
        $this->postJson('/api/checkout', $this->payload(['items' => [['product_id' => $products[0]->id, 'quantity' => 1]]]))
            ->assertCreated()->assertJsonCount(1, 'data.items');
        $this->assertSame(2, $user->carts()->count());
    }
}
