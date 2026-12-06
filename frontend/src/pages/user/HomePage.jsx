import { useContext } from 'react'
import { CatalogContext } from '../../utils/ProductState'
import HeroBanner from '../../components/user/catalog/HeroBanner'
import ProductCard from '../../components/user/catalog/ProductCard'
import SearchToolbar from '../../components/user/catalog/SearchToolbar'
import { ProductSkeletonGrid, EmptyCatalogState } from '../../components/user/catalog/CatalogFeedback'
import useDocumentSeo from '../../utils/useDocumentSeo'

// Halaman beranda menampilkan hero dan maksimal delapan produk.
export default function HomePage({ onAddToCart, onBuyNow, onOpenExplore, onProductOpen }) {
  const catalog = useContext(CatalogContext)
  const {
    categories,
    categoryId,
    clearFilters,
    error,
    gender,
    isLoading,
    products,
    searchInput,
    setCategoryId,
    setGender,
    setSearchInput,
  } = catalog

  const featuredProduct = catalog.featuredProduct

  useDocumentSeo({ title: 'Aromatic | Toko Parfum Pilihan Online', description: 'Temukan koleksi parfum terbaru Aromatic.' })

  // Tampilkan satu daftar produk sesuai urutan terbaru dari API.
  return (
    <div className="space-y-8 sm:space-y-10">
      {/* Hero tetap tampil saat produk dicari atau kategori dipilih. */}
      <HeroBanner
        featuredProduct={featuredProduct}
        onExploreCatalog={onOpenExplore}
        onShopNow={(prod) => {
          if (prod) onProductOpen(prod)
        }}
      />

      {/* Pencarian dan kategori berada tepat sebelum daftar produk. */}
      <SearchToolbar
        apiCategories={categories}
        categoryId={categoryId}
        gender={gender}
        onCategoryChange={setCategoryId}
        onClear={clearFilters}
        onGenderChange={setGender}
        onSearchChange={setSearchInput}
        searchValue={searchInput}
      />

      {/* Seluruh produk ditampilkan dalam satu grid. */}
      <section id="products">
          <div>
            {isLoading ? (
              <ProductSkeletonGrid />
            ) : products.length === 0 ? (
              <EmptyCatalogState
                actionLabel={error ? 'Coba lagi' : undefined}
                message={error || 'Saat ini belum ada parfum yang sesuai filter Anda.'}
                onReset={error ? catalog.reload : clearFilters}
                title={error ? 'Katalog tidak dapat dimuat' : 'Parfum tidak ditemukan'}
              />
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
                {products.slice(0, 8).map((product) => (
                  <ProductCard
                    key={product.id}
                    onAddToCart={onAddToCart}
                    onBuyNow={onBuyNow}
                    onOpen={onProductOpen}
                    product={product}
                  />
                ))}
              </div>
            )}
          </div>
          {!isLoading && products.length > 0 && (
            <div className="mt-6 flex justify-center">
              <button
                className="rounded-full border border-[#d9caed] bg-white px-6 py-2.5 text-xs font-bold text-[#633e9e] transition-colors hover:bg-[#f4effa]"
                onClick={onOpenExplore}
                type="button"
              >
                Lihat Semua di Katalog
              </button>
            </div>
          )}
        </section>
    </div>
  )
}
