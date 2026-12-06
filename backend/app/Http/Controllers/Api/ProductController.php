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

        // Filter status aktif
        if ($request->filled('is_active')) {
            $query->where('is_active', filter_var($request->is_active, FILTER_VALIDATE_BOOLEAN));
        }

        // Filter stok menipis
        if ($request->boolean('low_stock')) {
            $query->where('stock', '<=', 5);
        }

        $products = $query->latest()->paginate(
            min((int) $request->input('per_page', 12), 50)
        );

        return ProductResource::collection($products);
    }

    // Menampilkan detail satu produk untuk admin (termasuk yang nonaktif)
    public function adminShow($id)
    {
        $product = Product::with('category')->findOrFail($id);

        return new ProductResource($product);
    }

    /**
     * Ekstrak path relatif storage disk 'public' dari URL penuh atau path tersimpan.
     */
    protected function extractStoragePath(string $value): ?string
    {
        $trimmed = trim($value);
        if ($trimmed === '') {
            return null;
        }

        if (Product::isExternalUrl($trimmed)) {
            return $trimmed;
        }

        $storageMarker = '/storage/';
        $pos = strpos($trimmed, $storageMarker);
        if ($pos !== false) {
            return ltrim(substr($trimmed, $pos + strlen($storageMarker)), '/');
        }

        return ltrim($trimmed, '/');
    }

    protected function deleteLocalFileIfManaged(?string $path): void
    {
        if ($path && !Product::isExternalUrl($path)) {
            Storage::disk('public')->delete($path);
        }
    }

    protected function collectGalleryUrls(Request $request): array
    {
        return collect($request->input('gallery_urls', []))
            ->map(fn ($url) => trim((string) $url))
            ->filter(fn ($url) => $url !== '')
            ->values()
            ->all();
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
            'image_url' => 'nullable|url|max:1000',
            'gallery_images' => 'nullable|array|max:10',
            'gallery_images.*' => 'image|mimes:jpg,jpeg,png,webp|max:2048',
            'gallery_urls' => 'nullable|array|max:10',
            'gallery_urls.*' => 'nullable|url|max:1000',
            'is_active' => 'sometimes|boolean',
            'volume_ml' => 'nullable|integer|min:1|max:65535',
        ]);

        // Upload gambar atau simpan URL eksternal jika tersedia
        if ($request->hasFile('image')) {
            $validated['image'] = $request->file('image')
                ->store('products', 'public');
        } elseif ($request->filled('image_url')) {
            $validated['image'] = trim((string) $validated['image_url']);
        }

        // Upload galeri multi-foto dan/atau URL eksternal jika tersedia
        $galleryPaths = [];
        if ($request->hasFile('gallery_images')) {
            foreach ($request->file('gallery_images') as $file) {
                $galleryPaths[] = $file->store('products/gallery', 'public');
            }
        }
        $galleryPaths = array_merge($galleryPaths, $this->collectGalleryUrls($request));
        $validated['gallery'] = array_values(array_unique($galleryPaths));
        unset($validated['image_url'], $validated['gallery_images'], $validated['gallery_urls']);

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
            'image_url' => 'nullable|url|max:1000',
            'clear_image' => 'sometimes|boolean',
            'gallery_images' => 'nullable|array|max:10',
            'gallery_images.*' => 'image|mimes:jpg,jpeg,png,webp|max:2048',
            'gallery_urls' => 'nullable|array|max:10',
            'gallery_urls.*' => 'nullable|url|max:1000',
            'retained_gallery' => 'nullable|array',
            'retained_gallery.*' => 'nullable|string',
            'sync_gallery' => 'sometimes|boolean',
            'is_active' => 'required|boolean',
            'volume_ml' => 'nullable|integer|min:1|max:65535',
        ]);

        // Mengganti atau menghapus gambar utama (upload file, URL eksternal, atau hapus foto)
        if ($request->hasFile('image')) {
            $this->deleteLocalFileIfManaged($product->image);
            $validated['image'] = $request->file('image')
                ->store('products', 'public');
        } elseif ($request->filled('image_url')) {
            $this->deleteLocalFileIfManaged($product->image);
            $validated['image'] = trim((string) $validated['image_url']);
        } elseif ($request->boolean('clear_image')) {
            $this->deleteLocalFileIfManaged($product->image);
            $validated['image'] = null;
        }

        // Kelola galeri produk jika dikirim dari form
        $existingGallery = is_array($product->gallery) ? $product->gallery : [];
        if (
            $request->boolean('sync_gallery') ||
            $request->has('retained_gallery') ||
            $request->hasFile('gallery_images') ||
            $request->has('gallery_urls')
        ) {
            $retained = collect($request->input('retained_gallery', []))
                ->map(fn ($entry) => $this->extractStoragePath((string) $entry))
                ->filter(fn ($path) => $path && in_array($path, $existingGallery, true))
                ->values()
                ->all();

            // Hapus file galeri lokal lama yang dibuang oleh admin (URL eksternal tidak dihapus dari disk)
            foreach ($existingGallery as $oldPath) {
                if (!in_array($oldPath, $retained, true)) {
                    $this->deleteLocalFileIfManaged($oldPath);
                }
            }

            if ($request->hasFile('gallery_images')) {
                foreach ($request->file('gallery_images') as $file) {
                    $retained[] = $file->store('products/gallery', 'public');
                }
            }

            $retained = array_merge($retained, $this->collectGalleryUrls($request));
            $validated['gallery'] = array_values(array_unique($retained));
        }

        unset(
            $validated['image_url'],
            $validated['clear_image'],
            $validated['gallery_images'],
            $validated['gallery_urls'],
            $validated['retained_gallery'],
            $validated['sync_gallery']
        );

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

        // Menghapus gambar lokal produk dari storage (URL eksternal diabaikan)
        $this->deleteLocalFileIfManaged($product->image);

        if (is_array($product->gallery)) {
            foreach ($product->gallery as $galleryPath) {
                $this->deleteLocalFileIfManaged($galleryPath);
            }
        }

        $product->delete();

        return response()->json([
            'message' => 'Produk berhasil dihapus.',
        ]);
    }
}
