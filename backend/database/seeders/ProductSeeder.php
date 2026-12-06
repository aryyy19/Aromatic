<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Product;
use App\Models\Category;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        $products = [
            [
                'name' => 'Dior Sauvage',
                'brand' => 'Dior',
                'category' => 'Eau de Parfum',
                'target_gender' => 'male',
                'fragrance_type' => 'Fresh Spicy',
                'description' => 'Aroma segar dengan sentuhan rempah dan woody.',
                'price' => 1850000,
                'stock' => 20,
                'volume_ml' => 100,
            ],
            [
                'name' => 'Bleu de Chanel',
                'brand' => 'Chanel',
                'category' => 'Eau de Parfum',
                'target_gender' => 'male',
                'fragrance_type' => 'Woody Aromatic',
                'description' => 'Aroma elegan dengan karakter woody dan citrus.',
                'price' => 2100000,
                'stock' => 15,
                'volume_ml' => 100,
            ],
            [
                'name' => 'Versace Eros',
                'brand' => 'Versace',
                'category' => 'Eau de Toilette',
                'target_gender' => 'male',
                'fragrance_type' => 'Fresh Sweet',
                'description' => 'Aroma segar dan manis dengan karakter maskulin.',
                'price' => 1250000,
                'stock' => 18,
                'volume_ml' => 100,
            ],
            [
                'name' => 'YSL Y',
                'brand' => 'Yves Saint Laurent',
                'category' => 'Eau de Parfum',
                'target_gender' => 'male',
                'fragrance_type' => 'Fresh Woody',
                'description' => 'Perpaduan aroma segar, apel, dan woody.',
                'price' => 1750000,
                'stock' => 12,
                'volume_ml' => 100,
            ],
            [
                'name' => 'Good Girl',
                'brand' => 'Carolina Herrera',
                'category' => 'Parfum Wanita',
                'target_gender' => 'female',
                'fragrance_type' => 'Sweet Floral',
                'description' => 'Aroma manis dan floral dengan sentuhan gourmand.',
                'price' => 1650000,
                'stock' => 10,
                'volume_ml' => 80,
            ],
            [
                'name' => 'YSL Libre',
                'brand' => 'Yves Saint Laurent',
                'category' => 'Eau de Parfum',
                'target_gender' => 'female',
                'fragrance_type' => 'Floral Lavender',
                'description' => 'Aroma floral dengan perpaduan lavender dan vanilla.',
                'price' => 1900000,
                'stock' => 14,
                'volume_ml' => 90,
            ],
            [
                'name' => 'Baccarat Rouge 540',
                'brand' => 'Maison Francis Kurkdjian',
                'category' => 'Parfum Unisex',
                'target_gender' => 'unisex',
                'fragrance_type' => 'Amber Woody',
                'description' => 'Aroma amber woody dengan karakter manis.',
                'price' => 4500000,
                'stock' => 8,
                'volume_ml' => 70,
            ],
            [
                'name' => 'Acqua di Gio',
                'brand' => 'Giorgio Armani',
                'category' => 'Eau de Toilette',
                'target_gender' => 'male',
                'fragrance_type' => 'Aquatic Fresh',
                'description' => 'Aroma laut yang segar dan ringan.',
                'price' => 1450000,
                'stock' => 16,
                'volume_ml' => 100,
            ],
            [
                'name' => 'Marc Jacobs Daisy',
                'brand' => 'Marc Jacobs',
                'category' => 'Parfum Wanita',
                'target_gender' => 'female',
                'fragrance_type' => 'Floral Fresh',
                'description' => 'Aroma floral ringan dengan nuansa segar.',
                'price' => 1350000,
                'stock' => 11,
                'volume_ml' => 100,
            ],
            [
                'name' => 'CK One',
                'brand' => 'Calvin Klein',
                'category' => 'Parfum Unisex',
                'target_gender' => 'unisex',
                'fragrance_type' => 'Citrus Fresh',
                'description' => 'Aroma citrus segar yang cocok digunakan sehari-hari.',
                'price' => 850000,
                'stock' => 25,
                'volume_ml' => 100,
            ],
            [
                'name' => 'Jadore',
                'brand' => 'Dior',
                'category' => 'Parfum Wanita',
                'target_gender' => 'female',
                'fragrance_type' => 'Floral Fruity',
                'description' => 'Aroma floral elegan dengan sentuhan buah.',
                'price' => 1800000,
                'stock' => 9,
                'volume_ml' => 100,
            ],
            [
                'name' => 'Invictus',
                'brand' => 'Paco Rabanne',
                'category' => 'Eau de Toilette',
                'target_gender' => 'male',
                'fragrance_type' => 'Fresh Aquatic',
                'description' => 'Aroma sporty dengan karakter segar dan energik.',
                'price' => 1150000,
                'stock' => 17,
                'volume_ml' => 100,
            ],
        ];

        $imageByGender = [
            'male' => '/images/ocean-mist.jpg',
            'female' => '/images/velvet-noir.jpg',
            'unisex' => '/images/rose-aura.jpg',
            'gift' => '/images/amber-elixir.jpg',
        ];

        foreach ($products as $item) {
            // Mencari ID kategori berdasarkan nama
            $category = Category::where('name', $item['category'])->firstOrFail();

            $existing = Product::where('name', $item['name'])->first();
            $defaultImage = $imageByGender[$item['target_gender']] ?? '/images/velvet-noir.jpg';

            // Membuat atau memperbarui produk berdasarkan nama tanpa menimpa gambar kustom yang sudah ada
            Product::updateOrCreate(
                ['name' => $item['name']],
                [
                    'category_id' => $category->id,
                    'brand' => $item['brand'],
                    'target_gender' => $item['target_gender'],
                    'fragrance_type' => $item['fragrance_type'],
                    'description' => $item['description'],
                    'price' => $item['price'],
                    'stock' => $item['stock'],
                    'image' => $existing && $existing->image ? $existing->image : $defaultImage,
                    'is_active' => true,
                    'volume_ml' => $item['volume_ml'],
                ]
            );
        }
    }
}
