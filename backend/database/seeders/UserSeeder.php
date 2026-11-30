<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        // Membuat akun Admin
        User::updateOrCreate(
            ['email' => 'admin@perfume.com'],
            [
                'name' => 'Administrator',
                'password' => 'password123',
                'role' => 'admin',
                'gender_preference' => 'all',
            ]
        );

        // Membuat akun User
        User::updateOrCreate(
            ['email' => 'user@perfume.com'],
            [
                'name' => 'Perfume User',
                'password' => 'password123',
                'role' => 'user',
                'gender_preference' => 'all',
            ]
        );
    }
}
