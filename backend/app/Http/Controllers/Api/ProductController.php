<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ProductController extends Controller
{
    // Menampilkan katalog produk, pencarian, filter dan pagination
    public function index(Request $request)
    {
        $query = Product::with('category')
            ->where('is_active', true);

        // Pencarian berdasarkan nama atau brand
        if ($request->filled('search')) {
            $search = $request->search;

            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('brand', 'like', "%{$search}%");
            });
        }

        // Filter berdasarkan kategori
        if ($request->filled('category_id')) {
            $query->where('category_id', $request->category_id);
        }

        // Filter berdasarkan target gender
        if ($request->filled('target_gender')) {
            $query->where('target_gender', $request->target_gender);
        }

        // Filter harga minimum
        if ($request->filled('price_min')) {
            $query->where('price', '>=', $request->price_min);
        }

        // Filter harga maksimum
        if ($request->filled('price_max')) {
            $query->where('price', '<=', $request->price_max);
        }

        // Pagination maksimal 50 produk per halaman
        $products = $query->latest()->paginate(
            min((int) $request->input('per_page', 12), 50)
        );

        return ProductResource::collection($products);
    }

    // Menampilkan detail produk berdasarkan slug atau ID
    public function show($identifier)
    {
        $query = Product::with('category')
            ->where('is_active', true);

        // Mencari produk berdasarkan slug
        $query->where(function ($q) use ($identifier) {
            $q->where('slug', $identifier);

            // Tetap mendukung ID untuk kompatibilitas
            if (is_numeric($identifier)) {
                $q->orWhere('id', $identifier);
            }
        });

        $product = $query->firstOrFail();

        return new ProductResource($product);
    }

    // Menampilkan seluruh produk untuk admin
    public function adminIndex(Request $request)
    {
        $query = Product::with('category');

        // Pencarian produk untuk admin
        if ($request->filled('search')) {
            $search = $request->search;

            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('brand', 'like', "%{$search}%");
            });
        }

        // Filter kategori
        if ($request->filled('category_id')) {
            $query->where('category_id', $request->category_id);
        }

        $products = $query->latest()->paginate(
            min((int) $request->input('per_page', 12), 50)
        );

        return ProductResource::collection($products);
    }

    
    // Menambahkan produk
    public function store(Request $request)
    {
        // Validasi data produk
        $validated = $request->validate([
            'category_id' => 'required|exists:categories,id',
            'name' => 'required|string|max:150',
            'brand' => 'required|string|max:100',
            'target_gender' => 'required|in:male,female,unisex',
            'fragrance_type' => 'required|string|max:100',
            'description' => 'required|string',
            'price' => 'required|numeric|min:0',
            'stock' => 'required|integer|min:0',
            'image' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
            'is_active' => 'sometimes|boolean',
            'volume_ml' => 'nullable|integer|min:1|max:65535',
        ]);

        // Upload gambar jika tersedia
        if ($request->hasFile('image')) {
            $validated['image'] = $request->file('image')
                ->store('products', 'public');
        }

        // Default produk aktif jika tidak dikirim
        $validated['is_active'] = $validated['is_active'] ?? true;

        // Slug dibuat otomatis oleh Model Product
        $product = Product::create($validated);

        $product->load('category');

        return response()->json([
            'message' => 'Produk berhasil ditambahkan.',
            'data' => new ProductResource($product),
        ], 201);
    }

    // Mengubah produk
    public function update(Request $request, $id)
    {
        $product = Product::findOrFail($id);

        // Validasi data produk
        $validated = $request->validate([
            'category_id' => 'required|exists:categories,id',
            'name' => 'required|string|max:150',
            'brand' => 'required|string|max:100',
            'target_gender' => 'required|in:male,female,unisex',
            'fragrance_type' => 'required|string|max:100',
            'description' => 'required|string',
            'price' => 'required|numeric|min:0',
            'stock' => 'required|integer|min:0',
            'image' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
            'is_active' => 'required|boolean',
            'volume_ml' => 'nullable|integer|min:1|max:65535',
        ]);

        // Mengganti gambar lama jika gambar baru diunggah
        if ($request->hasFile('image')) {

            if ($product->image) {
                Storage::disk('public')->delete($product->image);
            }

            $validated['image'] = $request->file('image')
                ->store('products', 'public');
        }

        // Memperbarui produk tanpa mengubah slug
        $product->update($validated);

        $product->load('category');

        return response()->json([
            'message' => 'Produk berhasil diperbarui.',
            'data' => new ProductResource($product),
        ]);
    }


    // Menghapus produk
    public function destroy($id)
    {
        $product = Product::findOrFail($id);

        // Menghapus gambar produk dari storage
        if ($product->image) {
            Storage::disk('public')->delete($product->image);
        }

        $product->delete();

        return response()->json([
            'message' => 'Produk berhasil dihapus.',
        ]);
    }
}
