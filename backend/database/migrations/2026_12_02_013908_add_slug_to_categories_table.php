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
        Schema::table('categories', function (Blueprint $table) {
            $table->string('slug', 120)->nullable()->unique();
        });

        // Membuat slug untuk seluruh kategori yang sudah ada
        $categories = DB::table('categories')->orderBy('id')->get();

        foreach ($categories as $category) {
            $baseSlug = Str::slug($category->name);
            $slug = $baseSlug ?: 'category-' . $category->id;
            $number = 2;

            // Memastikan slug tidak sama dengan kategori lain
            while (DB::table('categories')->where('slug', $slug)->exists()) {
                $slug = $baseSlug . '-' . $number;
                $number++;
            }

            DB::table('categories')
                ->where('id', $category->id)
                ->update(['slug' => $slug]);
        }
    }

    public function down(): void
    {
        // Menghapus kolom slug jika migration di-rollback
        Schema::table('categories', function (Blueprint $table) {
            $table->dropColumn('slug');
        });
    }
};
