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

class CustomerOrderCancellationTest extends TestCase
{
    use DatabaseTransactions;

    private function checkout(): array
    {
        $user = User::factory()->create(['role' => 'user']);
        Sanctum::actingAs($user);
        $category = Category::create(['name' => 'Uji pembatalan ' . Str::uuid()]);
        $products = collect([100000, 200000])->map(fn ($price) => Product::create([
            'category_id' => $category->id, 'name' => 'Uji batal ' . Str::uuid(), 'brand' => 'Uji',
            'target_gender' => 'unisex', 'fragrance_type' => 'Fresh Spicy', 'description' => 'Produk pengujian.',
            'price' => $price, 'stock' => 10, 'is_active' => true,
        ]));
        $response = $this->postJson('/api/checkout', [
            'recipient_name' => 'Penerima Uji', 'phone_number' => '081234567890',
            'shipping_address' => 'Alamat Uji', 'payment_method' => 'qris',
            'items' => [['product_id' => $products[0]->id, 'quantity' => 2], ['product_id' => $products[1]->id, 'quantity' => 3]],
        ])->assertCreated();
        return [$user, $products, Order::findOrFail($response->json('data.id'))];
    }

    public function test_customer_cancels_entire_order_once_and_admin_sees_the_same_status(): void
    {
        [$user, $products, $order] = $this->checkout();
        $this->assertSame(8, $products[0]->fresh()->stock);
        $this->assertSame(7, $products[1]->fresh()->stock);
        $this->patchJson('/api/orders/' . $order->id . '/cancel')->assertOk()
            ->assertJsonPath('data.status', 'cancelled')->assertJsonCount(2, 'data.items');
        $this->assertSame(10, $products[0]->fresh()->stock);
        $this->assertSame(10, $products[1]->fresh()->stock);
        $this->assertSame(2, $order->items()->count());
        $this->assertEquals(800000, $order->fresh()->total_price);
        $this->patchJson('/api/orders/' . $order->id . '/cancel')->assertUnprocessable();
        $this->assertSame(10, $products[0]->fresh()->stock);
        Sanctum::actingAs(User::factory()->create(['role' => 'admin']));
        $this->getJson('/api/admin/orders/' . $order->id)->assertOk()->assertJsonPath('data.status', 'cancelled');
        $this->patchJson('/api/admin/orders/' . $order->id . '/status', ['status' => 'paid'])->assertUnprocessable();
        $this->assertSame('cancelled', $user->orders()->findOrFail($order->id)->status);
    }

    public function test_customer_cannot_cancel_another_customers_order(): void
    {
        [, $products, $order] = $this->checkout();
        Sanctum::actingAs(User::factory()->create(['role' => 'user']));
        $this->patchJson('/api/orders/' . $order->id . '/cancel')->assertNotFound();
        $this->assertSame('pending', $order->fresh()->status);
        $this->assertSame(8, $products[0]->fresh()->stock);
    }

    public function test_processed_orders_cannot_be_cancelled_by_customer(): void
    {
        foreach (['paid', 'shipped', 'completed'] as $status) {
            [, $products, $order] = $this->checkout();
            $order->update(['status' => $status]);
            $this->patchJson('/api/orders/' . $order->id . '/cancel')->assertUnprocessable();
            $this->assertSame($status, $order->fresh()->status);
            $this->assertSame(8, $products[0]->fresh()->stock);
        }
    }

    public function test_admin_cancellation_of_pending_order_cannot_restore_stock_twice(): void
    {
        [$user, $products, $order] = $this->checkout();
        Sanctum::actingAs(User::factory()->create(['role' => 'admin']));
        $this->patchJson('/api/admin/orders/' . $order->id . '/status', ['status' => 'cancelled'])->assertOk();
        Sanctum::actingAs($user);
        $this->patchJson('/api/orders/' . $order->id . '/cancel')->assertUnprocessable();
        $this->assertSame(10, $products[0]->fresh()->stock);
        $this->assertSame(10, $products[1]->fresh()->stock);
    }

    public function test_public_and_admin_cannot_use_customer_cancellation_endpoint(): void
    {
        $this->patchJson('/api/orders/1/cancel')->assertUnauthorized();
        Sanctum::actingAs(User::factory()->create(['role' => 'admin']));
        $this->patchJson('/api/orders/1/cancel')->assertForbidden();
    }
}
