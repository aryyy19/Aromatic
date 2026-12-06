import { useMemo, useState } from 'react'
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
          <div className="mt-3 h-3 w-1/2 rounded bg-[#f7f3fb]" />
          <div className="mt-1.5 h-4 w-3/4 rounded bg-[#f3edf9]" />
          <div className="mt-3 h-7 w-full rounded-xl bg-[#f7f3fb]" />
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

function sortProductsList(items, sortBy) {
  if (sortBy === 'price_asc') {
    return [...items].sort((a, b) => Number(a.price) - Number(b.price))
  }
  if (sortBy === 'price_desc') {
    return [...items].sort((a, b) => Number(b.price) - Number(a.price))
  }
  return items
}

export default function HomePage({
  activeTab,
  catalog,
  compareIds = [],
  onAddToCart,
  onOpenCompare,
  onOpenExplore,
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

  const [sortBy, setSortBy] = useState('featured')

  const featuredProduct =
    products.find((item) => item.name.toLowerCase().includes('velvet')) ||
    products[0]

  const hasActiveFilters = Boolean(searchInput.trim() || categoryId || gender)

  const sortedProducts = useMemo(
    () => sortProductsList(products, sortBy),
    [products, sortBy],
  )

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
            title: 'Aromatic — Toko Parfum Pilihan Online',
            description:
              'Belanja parfum pilihan di Aromatic. Koleksi aroma terkurasi, bandingkan parfum dengan AI, dan pengiriman aman.',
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
                onAddToCart={onAddToCart}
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
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-[#181322] uppercase sm:text-2xl">
              JELAJAHI AROMA
            </h1>
            <p className="mt-0.5 text-xs text-[#6e677a] sm:text-sm">
              Saring berdasarkan koleksi, suasana, harga, atau karakter aroma
            </p>
          </div>

          <label className="flex items-center gap-2 text-xs text-[#6e677a]">
            <span>Urutkan:</span>
            <select
              aria-label="Urutkan produk"
              className="h-9 rounded-xl border border-[#e3d7f3] bg-white px-3 text-xs font-bold text-[#181322] outline-none focus:border-[#633e9e]"
              onChange={(event) => setSortBy(event.target.value)}
              value={sortBy}
            >
              <option value="featured">Unggulan</option>
              <option value="price_asc">Harga Terendah</option>
              <option value="price_desc">Harga Tertinggi</option>
            </select>
          </label>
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
        ) : sortedProducts.length === 0 ? (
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
            {sortedProducts.map((product) => (
              <ProductCard
                isCompared={compareIds.includes(product.id)}
                isWishlisted={wishlistIds.includes(product.id)}
                key={product.id}
                onAddToCart={onAddToCart}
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

  // Home E-Commerce Storefront View
  const bestSellerProducts = sortedProducts.slice(0, 4)
  const remainingProducts = sortedProducts.slice(4)
  const catalogShowcase = showAllHome
    ? sortedProducts
    : remainingProducts.length > 0
      ? remainingProducts.slice(0, 8)
      : sortedProducts

  const filteredTitle = gender
    ? `KOLEKSI ${
        DEFAULT_CATEGORIES.find((c) => c.target_gender === gender)?.name ||
        gender
      }`
    : categoryId
      ? categories.find((c) => String(c.id) === String(categoryId))?.name ||
        'HASIL FILTER'
      : 'HASIL PENCARIAN'

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* Quick Search Bar on Storefront */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="flex h-11 flex-1 items-center gap-2.5 rounded-2xl border border-[#e3d7f3] bg-[#fcfbfe] px-4 text-[#6e677a] transition-colors focus-within:border-[#633e9e] focus-within:bg-white">
          <Icon name="search" size={18} />
          <span className="sr-only">Cari parfum di Aromatic</span>
          <input
            className="w-full min-w-0 bg-transparent text-sm text-[#181322] outline-none placeholder:text-[#968fa3]"
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Cari Dior Sauvage, Bleu de Chanel, floral, atau woody..."
            type="search"
            value={searchInput}
          />
          {searchInput && (
            <button
              aria-label="Hapus pencarian"
              className="text-[#7c7488] hover:text-[#181322]"
              onClick={() => setSearchInput('')}
              type="button"
            >
              <Icon name="close" size={16} />
            </button>
          )}
        </label>

        {onOpenCompare && (
          <button
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-2xl border border-[#e3d7f3] bg-[#f4effa] px-4 text-xs font-bold text-[#633e9e] transition-colors hover:bg-[#e8ddf6]"
            onClick={onOpenCompare}
            type="button"
          >
            <Icon name="compare" size={16} />
            <span>
              Bandingkan Parfum{compareIds.length > 0 ? ` (${compareIds.length})` : ''}
            </span>
          </button>
        )}
      </div>

      {/* Hero Banner & Service Perks */}
      {!hasActiveFilters && (
        <HeroBanner
          featuredProduct={featuredProduct}
          onExploreCatalog={onOpenExplore}
          onShopNow={(prod) => {
            if (prod) onProductOpen(prod)
          }}
        />
      )}

      {/* Category Rail */}
      <CategoryRail
        categories={DEFAULT_CATEGORIES}
        categoryId={categoryId}
        gender={gender}
        onClear={clearFilters}
        onSelectCategory={handleSelectCategory}
        onViewAll={onShowAllBestSellers}
      />

      {/* Filtered Results View OR Multi-Section Storefront */}
      {hasActiveFilters ? (
        <section aria-labelledby="filtered-products-heading" id="products">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2
                className="text-sm font-extrabold tracking-wider text-[#181322] uppercase sm:text-base"
                id="filtered-products-heading"
              >
                {filteredTitle}
              </h2>
              <p className="mt-0.5 text-xs text-[#6e677a]">
                Menampilkan {sortedProducts.length} parfum
              </p>
            </div>

            <div className="flex items-center gap-2">
              <select
                aria-label="Urutkan hasil"
                className="h-9 rounded-xl border border-[#e3d7f3] bg-white px-3 text-xs font-bold text-[#181322] outline-none focus:border-[#633e9e]"
                onChange={(event) => setSortBy(event.target.value)}
                value={sortBy}
              >
                <option value="featured">Unggulan</option>
                <option value="price_asc">Harga Terendah</option>
                <option value="price_desc">Harga Tertinggi</option>
              </select>
              <button
                className="h-9 rounded-xl border border-[#e3d7f3] bg-[#f4effa] px-3.5 text-xs font-bold text-[#633e9e] uppercase hover:bg-[#e8ddf6]"
                onClick={clearFilters}
                type="button"
              >
                Reset
              </button>
            </div>
          </div>

          <div className="mt-4">
            {isLoading ? (
              <ProductSkeletonGrid />
            ) : sortedProducts.length === 0 ? (
              <EmptyCatalogState
                actionLabel={error ? 'Coba lagi' : undefined}
                message={error || 'Saat ini belum ada parfum yang sesuai filter Anda.'}
                onReset={error ? catalog.reload : clearFilters}
                title={error ? 'Katalog tidak dapat dimuat' : 'Parfum tidak ditemukan'}
              />
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
                {sortedProducts.map((product) => (
                  <ProductCard
                    isCompared={compareIds.includes(product.id)}
                    isWishlisted={wishlistIds.includes(product.id)}
                    key={product.id}
                    onAddToCart={onAddToCart}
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
      ) : (
        <>
          {/* Section 1: Best Sellers 1*/}
          <section aria-labelledby="best-sellers-heading" id="products">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2
                  className="text-sm font-extrabold tracking-wider text-[#181322] uppercase sm:text-base"
                  id="best-sellers-heading"
                >
                  PARFUM TERLARIS
                </h2>
                <p className="mt-0.5 text-xs text-[#6e677a]">
                  Pilihan favorit pelanggan dengan aroma paling diminati
                </p>
              </div>
              <button
                className="shrink-0 text-xs font-bold tracking-wide text-[#633e9e] uppercase transition-colors hover:text-[#4e2d83]"
                onClick={onOpenExplore || onShowAllBestSellers}
                type="button"
              >
                LIHAT SEMUA
              </button>
            </div>

            <div className="mt-4">
              {isLoading ? (
                <ProductSkeletonGrid />
              ) : bestSellerProducts.length === 0 ? (
                <EmptyCatalogState
                  actionLabel={error ? 'Coba lagi' : undefined}
                  message={error || 'Belum ada produk parfum tersedia.'}
                  onReset={error ? catalog.reload : clearFilters}
                  title={error ? 'Katalog tidak dapat dimuat' : 'Parfum belum tersedia'}
                />
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
                  {bestSellerProducts.map((product) => (
                    <ProductCard
                      isCompared={compareIds.includes(product.id)}
                      isWishlisted={wishlistIds.includes(product.id)}
                      key={product.id}
                      onAddToCart={onAddToCart}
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

          {/* Mid-Page Compare Feature Strip */}
          {onOpenCompare && (
            <section className="flex flex-col justify-between gap-4 rounded-2xl border border-[#e3d7f3] bg-[#faf7fd] p-5 sm:flex-row sm:items-center sm:p-6">
              <div className="flex items-start gap-3.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#633e9e] text-white">
                  <Icon name="compare" size={20} />
                </span>
                <div>
                  <h2 className="text-sm font-extrabold text-[#181322] sm:text-base">
                    Bingung Memilih Dua Parfum?
                  </h2>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#5c5568] sm:text-sm">
                    Bandingkan 2 parfum secara berdampingan dan dapatkan rekomendasi singkat AI sesuai karakter acara Anda.
                  </p>
                </div>
              </div>
              <button
                className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#181322] px-5 text-xs font-bold tracking-wider text-white uppercase transition-colors hover:bg-[#2a213b]"
                onClick={onOpenCompare}
                type="button"
              >
                <span>Bandingkan Sekarang</span>
                <Icon name="arrowRight" size={14} />
              </button>
            </section>
          )}

          {/* Section 2: Full / Curated Catalog Grid */}
          {!isLoading && sortedProducts.length > 4 && (
            <section aria-labelledby="catalog-all-heading">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2
                    className="text-sm font-extrabold tracking-wider text-[#181322] uppercase sm:text-base"
                    id="catalog-all-heading"
                  >
                    KOLEKSI KATALOG LAINNYA
                  </h2>
                  <p className="mt-0.5 text-xs text-[#6e677a]">
                    Jelajahi {sortedProducts.length} pilihan parfum tersedia di etalase
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    aria-label="Urutkan katalog"
                    className="h-9 rounded-xl border border-[#e3d7f3] bg-white px-3 text-xs font-bold text-[#181322] outline-none focus:border-[#633e9e]"
                    onChange={(event) => setSortBy(event.target.value)}
                    value={sortBy}
                  >
                    <option value="featured">Unggulan</option>
                    <option value="price_asc">Harga Terendah</option>
                    <option value="price_desc">Harga Tertinggi</option>
                  </select>
                  <button
                    className="h-9 rounded-xl border border-[#e3d7f3] bg-[#f4effa] px-3.5 text-xs font-bold text-[#633e9e] uppercase hover:bg-[#e8ddf6]"
                    onClick={onShowAllBestSellers}
                    type="button"
                  >
                    {showAllHome ? 'Ringkas' : 'Semua'}
                  </button>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
                {catalogShowcase.map((product) => (
                  <ProductCard
                    isCompared={compareIds.includes(product.id)}
                    isWishlisted={wishlistIds.includes(product.id)}
                    key={product.id}
                    onAddToCart={onAddToCart}
                    onOpen={onProductOpen}
                    onToggleCompare={onToggleCompare}
                    onToggleWishlist={onToggleWishlist}
                    product={product}
                  />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  )
}
