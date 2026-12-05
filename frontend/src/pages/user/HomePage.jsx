import { useOutletContext } from 'react-router-dom'
import HeroBanner from '../../components/user/HeroBanner'
import CategoryRail from '../../components/user/CategoryRail'
import ProductCard from '../../components/user/ProductCard'
import SearchToolbar from '../../components/user/SearchToolbar'
import Icon from '../../components/shared/Icon'
import { DEFAULT_CATEGORIES } from '../../utils/catalogData'
import { useCategories } from '../../utils/CategoryContext'
import { useProducts } from '../../utils/ProductContext'
import { useCart } from '../../utils/CartContext'
import useDocumentSeo from '../../utils/useDocumentSeo'

function ProductSkeletonGrid() {
  return (
    <div
      aria-label="Memuat parfum"
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4"
    >
      {Array.from({ length: 4 }, (_, index) => (
        <div
          key={index}
          className="animate-pulse rounded-2xl border border-[#efeaf5] bg-white p-3"
        >
          <div className="aspect-square rounded-xl bg-[#f3edf9]" />
          <div className="mt-3 h-3.5 w-3/4 rounded bg-[#f3edf9]" />
          <div className="mt-2 h-2.5 w-1/2 rounded bg-[#f7f3fb]" />
        </div>
      ))}
    </div>
  )
}

function EmptyCatalogState({ actionLabel, message, onReset, title }) {
  return (
    <div className="flex min-h-56 flex-col items-center justify-center rounded-2xl border border-dashed border-[#dfd3ef] bg-[#fcfbfe] px-6 py-10 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f3edf9] text-[#633e9e]">
        <Icon name="search" size={20} />
      </span>
      <h3 className="mt-3 text-base font-bold text-[#181322]">{title}</h3>
      <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#6e677a] sm:text-sm">
        {message}
      </p>
      {onReset && (
        <button
          className="mt-5 rounded-full bg-[#6b43a8] px-5 py-2.5 text-xs font-bold tracking-wider text-white uppercase transition-colors hover:bg-[#57348f]"
          onClick={onReset}
          type="button"
        >
          {actionLabel || 'Tampilkan Semua Aroma'}
        </button>
      )}
    </div>
  )
}

export default function HomePage() {
  const {
    activeTab,
    addToCart,
    buyNow,
    openProductPage,
    setActiveTab,
    setShowAllHome,
    showAllHome,
  } = useOutletContext()
  const { categories: apiCategories } = useCategories()
  const {
    categoryId,
    clearFilters,
    error,
    gender,
    isLoading,
    page,
    products,
    productsMeta,
    reload,
    searchInput,
    setCategoryId,
    setGender,
    setPage,
    setSearchInput,
  } = useProducts()
  const {
    compareProducts,
    toggleCompare,
  } = useCart()

  const categories = apiCategories.length > 0 ? apiCategories : DEFAULT_CATEGORIES
  const compareIds = compareProducts.map((item) => item.id)

  function onShowAllBestSellers() {
    if (activeTab !== 'home') {
      setActiveTab('home')
      setShowAllHome(true)
    } else {
      setShowAllHome((prev) => !prev)
    }
  }

  const featuredProduct =
    products.find((item) => item.name.toLowerCase().includes('velvet')) ||
    products[0]

  const hasActiveFilters = Boolean(searchInput.trim() || categoryId || gender)

  const pageSeo =
    activeTab === 'explore'
      ? {
          title: 'Katalog Parfum | Aromatic',
          description:
            'Cari dan saring koleksi parfum Aromatic berdasarkan kategori, gender, dan karakter aroma.',
        }
      : {
          title: 'Aromatic — Temukan Aroma Khas Anda',
          description:
            'Temukan aroma khas Anda — koleksi parfum pilihan, kategori terkurasi, dan karakter aroma.',
        }

  useDocumentSeo(pageSeo)

  // Menghubungkan dropdown kategori dengan filter produk
  function handleSelectCategory(nextCategoryId) {
    setGender('')
    setCategoryId(nextCategoryId)
  }

  // Tampilan Katalog (pencarian, filter, dan pagination)
  if (activeTab === 'explore') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-[#181322] uppercase sm:text-2xl">
            KATALOG PARFUM
          </h1>
          <p className="mt-0.5 text-xs text-[#6e677a] sm:text-sm">
            Cari dan saring koleksi parfum berdasarkan kategori atau karakter aroma
          </p>
        </div>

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

        {isLoading ? (
          <ProductSkeletonGrid />
        ) : products.length === 0 ? (
          <EmptyCatalogState
            actionLabel={error ? 'Coba lagi' : undefined}
            message={
              error ||
              'Tidak ada parfum yang sesuai dengan pencarian atau filter kategori Anda.'
            }
            onReset={error ? reload : clearFilters}
            title={error ? 'Katalog tidak dapat dimuat' : 'Aroma tidak ditemukan'}
          />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
              {products.map((product) => (
                <ProductCard
                  isCompared={compareIds.includes(product.id)}
                  key={product.id}
                  onAddToCart={addToCart}
                  onBuyNow={buyNow}
                  onOpen={openProductPage}
                  onToggleCompare={toggleCompare}
                  product={product}
                />
              ))}
            </div>

            {productsMeta?.last_page > 1 && (
              <div className="flex items-center justify-between border-t border-[#f2ecf9] pt-4 text-xs">
                <button
                  className="rounded-full border border-[#e3d7f3] bg-white px-4 py-2 font-bold text-[#181322] disabled:opacity-40"
                  disabled={page <= 1 || isLoading}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  type="button"
                >
                  Sebelumnya
                </button>
                <span className="font-semibold text-[#6e677a]">
                  Halaman {productsMeta.current_page || page} dari {productsMeta.last_page}
                </span>
                <button
                  className="rounded-full border border-[#e3d7f3] bg-white px-4 py-2 font-bold text-[#181322] disabled:opacity-40"
                  disabled={page >= productsMeta.last_page || isLoading}
                  onClick={() => setPage((p) => Math.min(productsMeta.last_page, p + 1))}
                  type="button"
                >
                  Berikutnya
                </button>
              </div>
            )}
          </>
        )}
      </div>
    )
  }

  // Tampilan Beranda
  const visibleHomeProducts =
    hasActiveFilters || showAllHome ? products : products.slice(0, 4)

  const selectedCategory = categories.find(
    (item) => String(item.id) === String(categoryId),
  )

  const sectionTitle = selectedCategory
    ? `KOLEKSI ${selectedCategory.name.toUpperCase()}`
    : gender
      ? `AROMA ${
          DEFAULT_CATEGORIES.find((c) => c.target_gender === gender)?.name ||
          gender
        }`
      : showAllHome
        ? 'SEMUA PARFUM'
        : 'TERLARIS'

  return (
    <div>
      <HeroBanner
        featuredProduct={featuredProduct}
        onShopNow={(prod) => {
          if (prod) openProductPage(prod)
        }}
      />

      {/* Dropdown Kategori Dinamis */}
      <CategoryRail
        categoryId={categoryId}
        onSelectCategory={handleSelectCategory}
      />

      <section
        aria-labelledby="best-sellers-heading"
        className="mt-6 sm:mt-8"
        id="products"
      >
        <div className="flex items-center justify-between">
          <h2
            className="text-sm font-extrabold tracking-wider text-[#181322] uppercase sm:text-base"
            id="best-sellers-heading"
          >
            {sectionTitle}
          </h2>
          <button
            className="text-xs font-bold tracking-wide text-[#633e9e] uppercase transition-colors hover:text-[#4e2d83]"
            onClick={() => {
              if (hasActiveFilters) {
                clearFilters()
              } else {
                onShowAllBestSellers()
              }
            }}
            type="button"
          >
            {hasActiveFilters ? 'RESET' : showAllHome ? 'TAMPILKAN SEDIKIT' : 'LIHAT SEMUA'}
          </button>
        </div>

        <div className="mt-4">
          {isLoading ? (
            <ProductSkeletonGrid />
          ) : visibleHomeProducts.length === 0 ? (
            <EmptyCatalogState
              actionLabel={error ? 'Coba lagi' : undefined}
              message={error || 'Saat ini belum ada parfum di kategori ini.'}
              onReset={error ? reload : clearFilters}
              title={error ? 'Katalog tidak dapat dimuat' : 'Parfum belum tersedia'}
            />
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
              {visibleHomeProducts.map((product) => (
                <ProductCard
                  isCompared={compareIds.includes(product.id)}
                  key={product.id}
                  onAddToCart={addToCart}
                  onBuyNow={buyNow}
                  onOpen={openProductPage}
                  onToggleCompare={toggleCompare}
                  product={product}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
