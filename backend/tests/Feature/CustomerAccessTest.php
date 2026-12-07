<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Facades\Http;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class CustomerAccessTest extends TestCase
{
    use DatabaseTransactions;

    public function test_visitors_cannot_use_customer_features(): void
    {
        Http::preventStrayRequests();
        foreach (['/api/cart', '/api/checkout', '/api/chatbot', '/api/compare/recommend'] as $path) {
            $this->postJson($path, [])->assertUnauthorized();
        }
        $this->getJson('/api/cart')->assertUnauthorized();
        Http::assertNothingSent();
    }

    public function test_public_catalog_remains_accessible(): void
    {
        $this->getJson('/api/products?per_page=12')->assertOk();
        $this->getJson('/api/categories')->assertOk();
    }

    public function test_customer_can_reach_cart_and_ai_validation(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => 'user']));
        Http::preventStrayRequests();
        $this->getJson('/api/cart')->assertOk();
        $this->postJson('/api/chatbot', [])->assertUnprocessable();
        $this->postJson('/api/compare/recommend', [])->assertUnprocessable();
        Http::assertNothingSent();
    }

    public function test_admin_cannot_use_customer_features(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => 'admin']));
        Http::preventStrayRequests();
        foreach (['/api/cart', '/api/checkout', '/api/chatbot', '/api/compare/recommend'] as $path) {
            $this->postJson($path, [])->assertForbidden();
        }
        Http::assertNothingSent();
    }

    public function test_admin_can_load_management_pages(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => 'admin']));
        foreach (['products', 'categories', 'orders', 'stats'] as $resource) {
            $this->getJson('/api/admin/' . $resource)->assertOk()->assertJsonStructure(['data']);
        }
    }
}
