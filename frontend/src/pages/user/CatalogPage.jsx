import { useContext } from 'react'
import { CatalogContext } from '../../utils/ProductState'
import ProductCard from '../../components/user/catalog/ProductCard'
import SearchToolbar from '../../components/user/catalog/SearchToolbar'
import { ProductSkeletonGrid, EmptyCatalogState } from '../../components/user/catalog/CatalogFeedback'
import useDocumentSeo from '../../utils/useDocumentSeo'

// Halaman katalog memiliki filter sendiri melalui Provider khusus halaman.
export default function CatalogPage({ onAddToCart, onBuyNow, onProductOpen }) {
  const catalog = useContext(CatalogContext)
  const { categories, categoryId, error, gender, isLoading, products, searchInput, setCategoryId, setGender, setSearchInput } = catalog
  useDocumentSeo({ title: 'Katalog Parfum | Aromatic', description: 'Cari parfum berdasarkan nama atau kategori.' })
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-[#181322] uppercase sm:text-2xl">
            KATALOG PARFUM
          </h1>
          <p className="mt-0.5 text-xs text-[#6e677a] sm:text-sm">
            Cari parfum berdasarkan nama atau kategori
          </p>
        </div>

      </div>

      <SearchToolbar
        apiCategories={categories}
        categoryId={categoryId}
        gender={gender}
        onCategoryChange={setCategoryId}
        onGenderChange={setGender}
        onSearchChange={setSearchInput}
        searchValue={searchInput}
      />

      {isLoading ? (
        <ProductSkeletonGrid />
      ) : products.length === 0 ? (
        <EmptyCatalogState
          actionLabel={error ? 'Coba lagi' : undefined}
          message={
            error ||
            'Tidak ada parfum yang sesuai dengan pencarian atau filter kategori Anda.'
          }
          onReset={error ? catalog.reload : undefined}
          title={error ? 'Katalog tidak dapat dimuat' : 'Aroma tidak ditemukan'}
        />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
          {products.map((product) => (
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
  )
}
