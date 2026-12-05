import HeroBanner from '../../components/catalog/HeroBanner'
import CategoryRail from '../../components/catalog/CategoryRail'
import ProductCard from '../../components/catalog/ProductCard'
import SearchToolbar from '../../components/catalog/SearchToolbar'
import Icon from '../../components/common/Icon'
import { DEFAULT_CATEGORIES } from '../../context/catalogData'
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

export default function HomePage({
  activeTab,
  catalog,
  compareIds = [],
  onProductOpen,
  onShowAllBestSellers,
  onToggleCompare,
  onToggleWishlist,
  showAllHome,
  wishlistIds,
}) {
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

  const featuredProduct =
    products.find((item) => item.name.toLowerCase().includes('velvet')) ||
    products[0]

  const hasActiveFilters = Boolean(searchInput.trim() || categoryId || gender)

  const pageSeo =
    activeTab === 'wishlist'
      ? {
          title: 'Favorit | Aromatic',
          description: 'Daftar parfum favorit pilihan Anda di Aromatic.',
        }
      : activeTab === 'explore'
        ? {
            title: 'Jelajahi Aroma | Aromatic',
            description:
              'Cari dan saring koleksi parfum Aromatic berdasarkan kategori, gender, dan karakter aroma.',
          }
        : {
            title: 'Aromatic — Temukan Aroma Khas Anda',
            description:
              'Temukan aroma khas Anda — koleksi parfum pilihan, kategori terkurasi, dan karakter aroma.',
          }

  useDocumentSeo(pageSeo)

  function handleSelectCategory(category) {
    if (category.target_gender) {
      const next = gender === category.target_gender ? '' : category.target_gender
      setCategoryId('')
      setGender(next)
      return
    }
    const nextId = String(categoryId) === String(category.id) ? '' : String(category.id)
    setGender('')
    setCategoryId(nextId)
  }

  // Wishlist Tab View
  if (activeTab === 'wishlist') {
    const wishlistedProducts = products.filter((item) =>
      wishlistIds.includes(item.id),
    )

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-[#f2ecf9] pb-4">
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-[#181322] uppercase sm:text-2xl">
              FAVORIT
            </h1>
            <p className="mt-0.5 text-xs text-[#6e677a]">
              Koleksi aroma favorit pilihan Anda ({wishlistedProducts.length})
            </p>
          </div>
        </div>

        {wishlistedProducts.length === 0 ? (
          <EmptyCatalogState
            message="Ketuk ikon hati pada parfum mana pun untuk menyimpannya di sini."
            onReset={onShowAllBestSellers}
            title="Belum ada favorit"
          />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
            {wishlistedProducts.map((product) => (
              <ProductCard
                isCompared={compareIds.includes(product.id)}
                isWishlisted
                key={product.id}
                onOpen={onProductOpen}
                onToggleCompare={onToggleCompare}
                onToggleWishlist={onToggleWishlist}
                product={product}
              />
            ))}
          </div>
        )}
      </div>
    )
  }

  // Explore Tab View
  if (activeTab === 'explore') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-[#181322] uppercase sm:text-2xl">
            JELAJAHI AROMA
          </h1>
          <p className="mt-0.5 text-xs text-[#6e677a] sm:text-sm">
            Saring berdasarkan koleksi, suasana, atau karakter aroma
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
            onReset={error ? catalog.reload : clearFilters}
            title={error ? 'Katalog tidak dapat dimuat' : 'Aroma tidak ditemukan'}
          />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard
                isCompared={compareIds.includes(product.id)}
                isWishlisted={wishlistIds.includes(product.id)}
                key={product.id}
                onOpen={onProductOpen}
                onToggleCompare={onToggleCompare}
                onToggleWishlist={onToggleWishlist}
                product={product}
              />
            ))}
          </div>
        )}
      </div>
    )
  }

  // Home Storefront View
  const visibleHomeProducts =
    hasActiveFilters || showAllHome ? products : products.slice(0, 4)

  const sectionTitle = gender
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
          if (prod) onProductOpen(prod)
        }}
      />

      <CategoryRail
        categories={DEFAULT_CATEGORIES}
        categoryId={categoryId}
        gender={gender}
        onClear={clearFilters}
        onSelectCategory={handleSelectCategory}
        onViewAll={onShowAllBestSellers}
      />

      <section
        aria-labelledby="best-sellers-heading"
        className="mt-7 sm:mt-10"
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
              onReset={error ? catalog.reload : clearFilters}
              title={error ? 'Katalog tidak dapat dimuat' : 'Parfum belum tersedia'}
            />
          ) : !showAllHome && !hasActiveFilters ? (
            /* Horizontal 3-card-peek row on mobile matching the reference image, responsive grid on sm+ */
            <div className="no-scrollbar -mx-1 flex gap-3 overflow-x-auto px-1 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4 lg:gap-5">
              {visibleHomeProducts.map((product) => (
                <div
                  key={product.id}
                  className="w-[138px] shrink-0 sm:w-auto sm:shrink"
                >
                  <ProductCard
                    isCompared={compareIds.includes(product.id)}
                    isWishlisted={wishlistIds.includes(product.id)}
                    onOpen={onProductOpen}
                    onToggleCompare={onToggleCompare}
                    onToggleWishlist={onToggleWishlist}
                    product={product}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
              {visibleHomeProducts.map((product) => (
                <ProductCard
                  isCompared={compareIds.includes(product.id)}
                  isWishlisted={wishlistIds.includes(product.id)}
                  key={product.id}
                  onOpen={onProductOpen}
                  onToggleCompare={onToggleCompare}
                  onToggleWishlist={onToggleWishlist}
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
