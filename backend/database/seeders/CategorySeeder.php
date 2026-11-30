<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Category;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            'Eau de Parfum',
            'Eau de Toilette',
            'Parfum Pria',
            'Parfum Wanita',
            'Parfum Unisex',
        ];

        foreach ($categories as $category) {
            // Membuat kategori jika belum tersedia
            Category::firstOrCreate([
                'name' => $category,
            ]);
        }
    }
}
