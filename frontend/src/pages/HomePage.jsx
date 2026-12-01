import HeroBanner from '../components/HeroBanner'
import CategoryRail from '../components/CategoryRail'
import ProductCard from '../components/ProductCard'
import SearchToolbar from '../components/SearchToolbar'
import Icon from '../components/Icon'
import { DEFAULT_CATEGORIES } from '../data/fallbackCatalog'

function ProductSkeletonGrid() {
  return (
    <div
      aria-label="Loading fragrances"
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

function EmptyCatalogState({ message, onReset, title }) {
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
          Show All Scents
        </button>
      )}
    </div>
  )
}

export default function HomePage({
  activeTab,
  catalog,
  onProductOpen,
  onShowAllBestSellers,
  onToggleWishlist,
  showAllHome,
  wishlistIds,
}) {
  const {
    categories,
    categoryId,
    clearFilters,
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
              WISHLIST
            </h1>
            <p className="mt-0.5 text-xs text-[#6e677a]">
              Your saved signature scents ({wishlistedProducts.length})
            </p>
          </div>
        </div>

        {wishlistedProducts.length === 0 ? (
          <EmptyCatalogState
            message="Tap the heart icon on any perfume to save your favorites here."
            onReset={onShowAllBestSellers}
            title="No favorites yet"
          />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
            {wishlistedProducts.map((product) => (
              <ProductCard
                isWishlisted
                key={product.id}
                onOpen={onProductOpen}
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
            EXPLORE SCENTS
          </h1>
          <p className="mt-0.5 text-xs text-[#6e677a] sm:text-sm">
            Filter by collection, mood, or fragrance notes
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
            message="No perfumes match your current search or category filter."
            onReset={clearFilters}
            title="No matching scents"
          />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard
                isWishlisted={wishlistIds.includes(product.id)}
                key={product.id}
                onOpen={onProductOpen}
                onToggleWishlist={onToggleWishlist}
                product={product}
              />
            ))}
          </div>
        )}
      </div>
    )
  }

  // Home Storefront View (matching the left screen of the mockup)
  const visibleHomeProducts =
    hasActiveFilters || showAllHome ? products : products.slice(0, 4)

  const sectionTitle = gender
    ? `${
        DEFAULT_CATEGORIES.find((c) => c.target_gender === gender)?.name ||
        gender
      } SCENTS`
    : showAllHome
      ? 'ALL FRAGRANCES'
      : 'BEST SELLERS'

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
            {hasActiveFilters ? 'RESET' : showAllHome ? 'SHOW LESS' : 'VIEW ALL'}
          </button>
        </div>

        <div className="mt-4">
          {isLoading ? (
            <ProductSkeletonGrid />
          ) : visibleHomeProducts.length === 0 ? (
            <EmptyCatalogState
              message="No fragrances found in this category right now."
              onReset={clearFilters}
              title="No perfumes available"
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
                    isWishlisted={wishlistIds.includes(product.id)}
                    onOpen={onProductOpen}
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
                  isWishlisted={wishlistIds.includes(product.id)}
                  key={product.id}
                  onOpen={onProductOpen}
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
