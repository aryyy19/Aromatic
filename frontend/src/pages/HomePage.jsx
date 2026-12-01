import CategoryRail from '../components/CategoryRail'
import HeroBanner from '../components/HeroBanner'
import ProductCard from '../components/ProductCard'
import SearchToolbar from '../components/SearchToolbar'
import OfferBanner from '../components/OfferBanner'
import Icon from '../components/Icon'

function ProductPlaceholder() {
  return (
    <div
      aria-label="Memuat produk"
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4"
    >
      {Array.from({ length: 4 }, (_, index) => (
        <div
          className="rounded-2xl border border-[#efe5db] bg-[#fffdf9] p-3"
          key={index}
        >
          <span className="block aspect-square rounded-xl bg-[#f5e7db]" />
          <i className="mt-3 block h-3 w-3/4 rounded bg-[#f5e7db]" />
          <i className="mt-3 block h-3 w-1/2 rounded bg-[#f5e7db]" />
        </div>
      ))}
    </div>
  )
}

function CatalogMessage({ error, hasFilters, onClear, onRetry }) {
  if (error) {
    return (
      <div
        className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-[#d9d2c7] bg-[#fdfbf7] px-6 py-8 text-center"
        role="alert"
      >
        <h3 className="mb-2 text-lg font-medium text-[#1f1b16]">
          Koleksi belum dapat dimuat
        </h3>
        <p className="m-0 max-w-[480px] text-sm leading-6 text-[#5e554a]">
          {error}
        </p>
        <button
          className="mt-6 min-h-11 rounded-lg bg-[#8b4926] px-5 text-sm font-medium text-white transition-colors hover:bg-[#713a20]"
          onClick={onRetry}
          type="button"
        >
          Coba lagi
        </button>
        <small className="mt-4 text-xs text-[#5e554a]">
          Pastikan backend Laravel berjalan dan alamat API sudah sesuai.
        </small>
      </div>
    )
  }

  return (
    <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-[#d9d2c7] bg-[#fdfbf7] px-6 py-8 text-center">
      <Icon className="text-[#5e554a]" name="search" size={18} />
      <h3 className="mb-2 mt-4 text-lg font-medium text-[#1f1b16]">
        {hasFilters ? 'Tidak ada parfum yang cocok' : 'Koleksi sedang disiapkan'}
      </h3>
      <p className="m-0 max-w-[480px] text-sm leading-6 text-[#5e554a]">
        {hasFilters
          ? 'Coba ubah pencarian atau filter untuk menemukan pilihan lainnya.'
          : 'Parfum pilihan kami akan segera hadir. Katalog akan diperbarui di sini.'}
      </p>
      {hasFilters && (
        <button
          className="mt-6 min-h-11 rounded-lg bg-[#8b4926] px-5 text-sm font-medium text-white transition-colors hover:bg-[#713a20]"
          onClick={onClear}
          type="button"
        >
          Hapus filter
        </button>
      )}
    </div>
  )
}

export default function HomePage({ catalog, onAddToCart, onProductOpen }) {
  const {
    categories,
    categoryError,
    categoryId,
    clearFilters,
    error,
    gender,
    isCategoriesLoading,
    isLoading,
    products,
    reload,
    searchInput,
    setCategoryId,
    setGender,
    setSearchInput,
  } = catalog
  const hasFilters = Boolean(searchInput.trim() || categoryId || gender)

  return (
    <>
      <HeroBanner />
      <SearchToolbar
        gender={gender}
        onGenderChange={setGender}
        onSearchChange={setSearchInput}
        searchValue={searchInput}
      />
      <CategoryRail
        categories={categories}
        categoryError={categoryError}
        categoryId={categoryId}
        gender={gender}
        isLoading={isCategoriesLoading}
        onCategoryChange={setCategoryId}
        onGenderChange={setGender}
      />

      <section
        aria-labelledby="products-title"
        className="my-8 scroll-mt-8 sm:my-12"
        id="products"
      >
        <h2
          className="mb-4 font-sans text-lg font-semibold text-[#2c241e] sm:mb-6 sm:text-xl"
          id="products-title"
        >
          Koleksi Farfume
        </h2>

        {isLoading ? (
          <ProductPlaceholder />
        ) : error || products.length === 0 ? (
          <CatalogMessage
            error={error}
            hasFilters={hasFilters}
            onClear={clearFilters}
            onRetry={reload}
          />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                onAdd={onAddToCart}
                onOpen={onProductOpen}
                product={product}
              />
            ))}
          </div>
        )}
      </section>

      <OfferBanner />
    </>
  )
}
