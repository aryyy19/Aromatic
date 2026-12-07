<?php

namespace App\Http\Resources;

use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'category_id' => $this->category_id,
            'category' => new CategoryResource($this->whenLoaded('category')),
            'name' => $this->name,
            'slug' => $this->slug,
            'brand' => $this->brand,
            'target_gender' => $this->target_gender,
            'fragrance_type' => $this->fragrance_type,
            'description' => $this->description,
            'price' => $this->price,
            'stock' => $this->stock,
            'image' => Product::resolveImageUrl($this->image),
            'gallery' => collect($this->gallery ?? [])
                ->filter()
                ->map(fn ($path) => Product::resolveImageUrl((string) $path))
                ->filter()
                ->values()
                ->all(),
            'is_active' => $this->is_active,
            'volume_ml' => $this->volume_ml,
            'created_at' => $this->created_at,
        ];
    }
}
