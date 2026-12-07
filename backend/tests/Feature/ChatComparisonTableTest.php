<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use Tests\TestCase;
use Laravel\Sanctum\Sanctum;

class ChatComparisonTableTest extends TestCase
{
    use DatabaseTransactions;

    private function fakeAi(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => 'user']));
        config(['services.gemini.key' => 'test-key', 'services.gemini.model' => 'test-model']);
        Http::preventStrayRequests();
        Http::fake(['generativelanguage.googleapis.com/*' => Http::response([
            'candidates' => [['content' => ['parts' => [['text' => 'Kedua parfum cocok untuk kebutuhan yang berbeda.']]]]],
        ])]);
    }

    public function test_comparison_table_uses_database_values_and_selected_order(): void
    {
        $this->fakeAi();
        $category = Category::create(['name' => 'Kategori uji tabel ' . Str::uuid()]);
        $products = collect([100000, 200000, 300000])->map(fn ($price) => Product::create([
            'category_id' => $category->id, 'name' => 'Parfum uji tabel ' . Str::uuid(),
            'brand' => 'Merek Uji', 'target_gender' => 'unisex', 'fragrance_type' => 'Eau de Parfum', 
            'description' => 'Deskripsi asli database.', 'price' => $price, 'stock' => 0, 'is_active' => true,
        ]));
        $response = $this->postJson('/api/chatbot', [
            'question' => 'Mana yang cocok untuk pria?',
            'product_ids' => [$products[1]->id, $products[0]->id],
        ])->assertOk()->assertJsonCount(2, 'comparison.products')
            ->assertJsonPath('comparison.products.0.id', $products[1]->id)
            ->assertJsonPath('comparison.products.1.id', $products[0]->id)
            ->assertJsonPath('comparison.products.0.kategori', $category->name)
            ->assertJsonPath('comparison.products.0.stok', 0)
            ->assertJsonPath('comparison.products.0.volume_ml', null);
        $this->assertEquals(200000, $response->json('comparison.products.0.harga_rupiah'));
        $this->assertSame('Deskripsi asli database.', $response->json('comparison.products.0.deskripsi'));
        Http::assertSentCount(1);
    }

    public function test_general_chat_has_no_comparison_table(): void
    {
        $this->fakeAi();
        $this->postJson('/api/chatbot', ['question' => 'Apa saja yang tersedia?'])
            ->assertOk()->assertJsonPath('comparison', null);
    }
}
