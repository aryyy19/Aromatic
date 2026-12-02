<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Category extends Model
{
    protected $fillable = [
        'name',
        'slug',
    ];

    // Membuat slug otomatis ketika kategori pertama kali dibuat
    protected static function booted(): void
    {
        static::creating(function ($category) {
            $baseSlug = Str::slug($category->name);
            $slug = $baseSlug ?: 'category';
            $number = 2;

            // Memastikan slug belum digunakan
            while (static::where('slug', $slug)->exists()) {
                $slug = ($baseSlug ?: 'category') . '-' . $number;
                $number++;
            }

            $category->slug = $slug;
        });
    }

    // Relasi kategori dengan banyak produk
    public function products()
    {
        return $this->hasMany(Product::class);
    }
}
