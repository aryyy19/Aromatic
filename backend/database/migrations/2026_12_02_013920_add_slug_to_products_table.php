<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

return new class extends Migration
{
    public function up(): void
    {
        // Menambahkan kolom slug dengan indeks unik
        Schema::table('products', function (Blueprint $table) {
            $table->string('slug', 180)->nullable()->unique();
        });

        // Membuat slug untuk seluruh produk yang sudah ada
        $products = DB::table('products')->orderBy('id')->get();

        foreach ($products as $product) {
            $baseSlug = Str::slug($product->name);
            $slug = $baseSlug ?: 'product-' . $product->id;
            $number = 2;

            // Memastikan slug tidak sama dengan produk lain
            while (DB::table('products')->where('slug', $slug)->exists()) {
                $slug = $baseSlug . '-' . $number;
                $number++;
            }

            DB::table('products')
                ->where('id', $product->id)
                ->update(['slug' => $slug]);
        }
    }

    public function down(): void
    {
        // Menghapus kolom slug jika migration di-rollback
        Schema::table('products', function (Blueprint $table) {
            $table->dropColumn('slug');
        });
    }
};
