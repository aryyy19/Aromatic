<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CategoryResource;
use App\Models\Category;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    // Menampilkan seluruh kategori
    public function index()
    {
        $categories = Category::latest()->get();

        return CategoryResource::collection($categories);
    }

    // Menampilkan detail kategori berdasarkan slug atau ID
    public function show($identifier)
    {
        $category = Category::where(function ($query) use ($identifier) {
            $query->where('slug', $identifier);

            // Tetap mendukung ID untuk kompatibilitas
            if (is_numeric($identifier)) {
                $query->orWhere('id', $identifier);
            }
        })->firstOrFail();

        return new CategoryResource($category);
    }

    // Menambahkan kategori baru
    public function store(Request $request)
    {
        // Validasi data kategori
        $validated = $request->validate([
            'name' => 'required|string|max:100|unique:categories,name',
        ]);

        // Membuat kategori, slug otomatis dibuat oleh Model
        $category = Category::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Kategori berhasil ditambahkan.',
            'data' => new CategoryResource($category),
        ], 201);
    }

    // Memperbarui kategori
    public function update(Request $request, $id)
    {
        // Mencari kategori berdasarkan ID
        $category = Category::findOrFail($id);

        // Validasi nama kategori
        $validated = $request->validate([
            'name' => 'required|string|max:100|unique:categories,name,' . $id,
        ]);

        // Mengubah nama tanpa mengubah slug
        $category->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Kategori berhasil diperbarui.',
            'data' => new CategoryResource($category),
        ]);
    }

    // Menghapus kategori
    public function destroy($id)
    {
        $category = Category::findOrFail($id);

        // Kategori tidak dapat dihapus jika masih memiliki produk
        if ($category->products()->exists()) {
            return response()->json([
                'message' => 'Kategori tidak dapat dihapus karena masih memiliki produk.',
            ], 422);
        }

        $category->delete();

        return response()->json([
            'message' => 'Kategori berhasil dihapus.',
        ]);
    }
}
