<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Order extends Model
{
    protected $fillable = [
        'user_id',
        'order_number',
        'total_price',
        'status',
        'payment_method',
        'recipient_name',
        'shipping_address',
        // Simpan nomor telepon sebagai teks agar awalan nomor tetap utuh.
        'phone_number',
        // Izinkan catatan pesanan diisi melalui Eloquent.
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'total_price' => 'decimal:2',
        ];
    }

    // Relasi: Order dimiliki satu User
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    // Relasi: Order memiliki banyak OrderItem
    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }
}
