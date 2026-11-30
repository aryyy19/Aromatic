<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Menjalankan Seeder sesuai urutan
        $this->call([
            UserSeeder::class,
            CategorySeeder::class,
            ProductSeeder::class,
            FaqSeeder::class,
        ]);
    }
}
