<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Product extends Model
{
    protected $fillable = [
        'category_id',
        'name',
        'slug',
        'brand',
        'target_gender',
        'fragrance_type',
        'description',
        'price',
        'stock',
        'image',
        'gallery',
        'is_active',
        'volume_ml',
    ];

    protected function casts(): array
    {
        return [
            'price' => 'decimal:2',
            'gallery' => 'array',
            'is_active' => 'boolean',
        ];
    }

    // Membuat slug otomatis ketika produk pertama kali dibuat
    protected static function booted(): void
    {
        static::creating(function ($product) {
            $baseSlug = Str::slug($product->name);
            $slug = $baseSlug ?: 'product';
            $number = 2;

            // Memastikan slug belum digunakan
            while (static::where('slug', $slug)->exists()) {
                $slug = ($baseSlug ?: 'product') . '-' . $number;
                $number++;
            }

            $product->slug = $slug;
        });
    }

    // Relasi produk dengan kategori
    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    // Relasi produk dengan keranjang
    public function carts()
    {
        return $this->hasMany(Cart::class);
    }

    // Relasi produk dengan item pesanan
    public function orderItems()
    {
        return $this->hasMany(OrderItem::class);
    }

    /**
     * Cek apakah path merupakan URL eksternal atau path publik absolut.
     */
    public static function isExternalUrl(?string $path): bool
    {
        if (!$path) {
            return false;
        }

        $trimmed = trim($path);

        if (
            str_starts_with($trimmed, 'http://') ||
            str_starts_with($trimmed, 'https://') ||
            str_starts_with($trimmed, '//') ||
            str_starts_with($trimmed, 'data:image/') ||
            str_starts_with(strtolower($trimmed), 'www.')
        ) {
            return true;
        }

        return str_starts_with($trimmed, '/') && !str_starts_with($trimmed, '/storage/');
    }

    /**
     * Kembalikan URL gambar yang siap ditampilkan baik dari storage lokal maupun URL luar.
     */
    public static function resolveImageUrl(?string $path): ?string
    {
        if (!$path) {
            return null;
        }

        $trimmed = trim($path);
        if ($trimmed === '') {
            return null;
        }

        if (str_starts_with(strtolower($trimmed), 'www.')) {
            return 'https://' . $trimmed;
        }

        if (static::isExternalUrl($trimmed)) {
            return $trimmed;
        }

        $storagePath = str_starts_with($trimmed, '/storage/')
            ? substr($trimmed, strlen('/storage/'))
            : ltrim($trimmed, '/');

        return url('api/product-images/' . $storagePath);
    }
}
