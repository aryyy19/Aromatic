<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AccountSettingsTest extends TestCase
{
    use DatabaseTransactions;

    public function test_both_roles_can_edit_only_their_own_display_name(): void
    {
        foreach (['user', 'admin'] as $role) {
            $user = User::factory()->create(['role' => $role]);
            $other = User::factory()->create(['name' => 'Nama tetap']);
            Sanctum::actingAs($user);
            $response = $this->patchJson('/api/user/profile', [
                'name' => 'Nama Baru', 'user_id' => $other->id, 'role' => 'changed', 'email' => 'ignored@example.test',
            ])->assertOk()->assertJsonPath('user.name', 'Nama Baru')->assertJsonPath('user.role', $role);
            $this->assertSame($user->email, $user->fresh()->email);
            $this->assertSame('Nama Baru', $user->fresh()->name);
            $this->assertSame('Nama tetap', $other->fresh()->name);
            $this->assertArrayNotHasKey('password', $response->json('user'));
        }
    }

    public function test_name_is_required_and_limited(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);
        foreach (['', '   ', str_repeat('a', 256)] as $name) {
            $this->patchJson('/api/user/profile', ['name' => $name])->assertUnprocessable()->assertJsonValidationErrors('name');
        }
        $this->assertSame($user->name, $user->fresh()->name);
    }

    public function test_both_roles_can_change_password_and_login_with_the_new_password(): void
    {
        foreach (['user', 'admin'] as $role) {
            $user = User::factory()->create(['role' => $role, 'password' => 'OldPassword123']);
            Sanctum::actingAs($user);
            $this->putJson('/api/user/password', [
                'current_password' => 'OldPassword123', 'password' => 'NewPassword456', 'password_confirmation' => 'NewPassword456',
            ])->assertOk();
            $this->assertTrue(Hash::check('NewPassword456', $user->fresh()->password));
            $this->assertNotSame('NewPassword456', $user->fresh()->password);
            $this->postJson('/api/login', ['email' => $user->email, 'password' => 'OldPassword123'])->assertUnprocessable();
            $this->postJson('/api/login', ['email' => $user->email, 'password' => 'NewPassword456'])->assertOk();
        }
    }

    public function test_invalid_password_changes_do_not_modify_the_password(): void
    {
        $user = User::factory()->create(['password' => 'OldPassword123']);
        Sanctum::actingAs($user);
        foreach ([
            ['current_password' => 'WrongPassword', 'password' => 'NewPassword456', 'password_confirmation' => 'NewPassword456'],
            ['current_password' => 'OldPassword123', 'password' => 'NewPassword456', 'password_confirmation' => 'Mismatch123'],
            ['current_password' => 'OldPassword123', 'password' => 'short', 'password_confirmation' => 'short'],
            ['current_password' => 'OldPassword123', 'password' => 'OldPassword123', 'password_confirmation' => 'OldPassword123'],
        ] as $payload) {
            $this->putJson('/api/user/password', $payload)->assertUnprocessable();
            $this->assertTrue(Hash::check('OldPassword123', $user->fresh()->password));
        }
    }

    public function test_visitors_cannot_change_account_details(): void
    {
        $this->patchJson('/api/user/profile', ['name' => 'No access'])->assertUnauthorized();
        $this->putJson('/api/user/password', [])->assertUnauthorized();
    }
}
