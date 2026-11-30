<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Product extends Model
{
    protected $fillable = [
        'category_id',
        'name',
        'brand',
        'target_gender',
        'fragrance_type',
        'description',
        'price',
        'stock',
        'image',
        'is_active',
        'volume_ml',
    ];

    protected function casts(): array
    {
        return [
            'price' => 'decimal:2',
            'is_active' => 'boolean',
        ];
    }

    // Relasi: Product dimiliki satu Category
    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    // Relasi: Product dapat masuk ke banyak Cart
    public function carts(): HasMany
    {
        return $this->hasMany(Cart::class);
    }

    // Relasi: Product memiliki banyak OrderItem
    public function orderItems(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }
}
