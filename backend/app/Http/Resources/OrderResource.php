<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'order_number' => $this->order_number,
            'user' => new UserResource($this->whenLoaded('user')),
            'total_price' => $this->total_price,
            'status' => $this->status,
            'payment_method' => $this->payment_method,
            'recipient_name' => $this->recipient_name,
            'shipping_address' => $this->shipping_address,
            // Kembalikan nomor sebagai teks; pesanan lama dapat bernilai NULL.
            'phone_number' => $this->phone_number,
            // Sertakan catatan pesanan; nilainya NULL jika tidak diisi.
            'notes' => $this->notes,
            'items' => OrderItemResource::collection(
                $this->whenLoaded('items')
            ),
            'created_at' => $this->created_at,
        ];
    }
}
