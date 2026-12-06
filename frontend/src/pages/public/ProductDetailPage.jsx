import { useEffect, useMemo, useState } from 'react'
import Icon from '../../components/common/Icon'
import formatPrice from '../../components/common/formatPrice'
import NoteIllustration from '../../components/catalog/NoteIllustration'
import ProductCard from '../../components/catalog/ProductCard'
import { getProductByIdentifier } from '../../api/catalogApi'
import {
  enrichProduct,
  FALLBACK_PRODUCTS,
  getGenderLabel,
} from '../../context/catalogData'
import useDocumentSeo from '../../utils/useDocumentSeo'

function ProductDetailSkeleton() {
  useDocumentSeo({
    title: 'Memuat Detail Parfum... | Aromatic',
  })

  return (
    <div className="animate-pulse space-y-6">
      <div className="h-9 w-28 rounded-full bg-[#f3edf9]" />
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-10">
        <div className="aspect-square rounded-[22px] bg-[#f3edf9]" />
        <div className="space-y-4">
          <div className="h-7 w-2/3 rounded bg-[#f3edf9]" />
          <div className="h-4 w-1/3 rounded bg-[#f7f3fb]" />
          <div className="h-20 w-full rounded bg-[#f7f3fb]" />
          <div className="h-24 w-full rounded-2xl bg-[#f3edf9]" />
        </div>
      </div>
    </div>
  )
}

function ProductNotFound({ fetchError, onBack }) {
  useDocumentSeo({
    title: 'Parfum Tidak Ditemukan | Aromatic',
    description:
      fetchError ||
      'Produk parfum yang Anda cari tidak tersedia atau alamat URL telah berubah.',
  })

  return (
    <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-[#dfd3ef] bg-[#fcfbfe] px-6 py-12 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f3edf9] text-[#633e9e]">
        <Icon name="bottle" size={22} />
      </span>
      <h1 className="mt-4 text-lg font-bold text-[#181322]">
        Parfum tidak ditemukan
      </h1>
      <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#6e677a] sm:text-sm">
        {fetchError ||
          'Produk yang Anda cari mungkin sudah tidak tersedia atau alamat URL berubah.'}
      </p>
      <button
        className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#6b43a8] px-5 py-2.5 text-xs font-bold tracking-wider text-white uppercase transition-colors hover:bg-[#57348f]"
        onClick={onBack}
        type="button"
      >
        <Icon name="arrowLeft" size={16} />
        <span>Kembali ke Toko</span>
      </button>
    </div>
  )
}

function ProductDetailContent({
  compareIds = [],
  isCompared = false,
  isWishlisted,
  onAddToCart,
  onBack,
  onBuyNow,
  onProductOpen,
  onToggleCompare,
  onToggleWishlist,
  product,
  relatedProducts,
  wishlistIds,
}) {
  const [slideIndex, setSlideIndex] = useState(0)
  const [isSubmittingAction, setIsSubmittingAction] = useState(false)

  const gallery =
    Array.isArray(product.gallery) && product.gallery.length > 0
      ? product.gallery
      : [product.image]

  const currentImage = gallery[slideIndex] || product.image
  const isOutOfStock = Number(product.stock) < 1
  const notes = product.notes || {
    top: 'Bergamot, Pir',
    heart: 'Anggrek Hitam, Mawar',
    base: 'Vanila, Nilam',
  }

  const seoDescription = useMemo(() => {
    const parts = [
      product.name,
      product.brand ? `oleh ${product.brand}` : null,
      product.fragrance_type || null,
      product.volume_ml ? `${product.volume_ml} ml` : null,
    ]
      .filter(Boolean)
      .join(' • ')

    return product.description
      ? `${parts} — ${product.description}`
      : `${parts} — Temukan parfum pilihan di Aromatic.`
  }, [product])

  const productJsonLd = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      description: product.description || seoDescription,
      image: product.image
        ? [new URL(product.image, window.location.origin).href]
        : undefined,
      brand: product.brand
        ? {
            '@type': 'Brand',
            name: product.brand,
          }
        : undefined,
      category: product.category?.name || getGenderLabel(product),
      offers: {
        '@type': 'Offer',
        price: Number(product.price) || 0,
        priceCurrency: Number(product.price) >= 1000 ? 'IDR' : 'USD',
        availability: isOutOfStock
          ? 'https://schema.org/OutOfStock'
          : 'https://schema.org/InStock',
        url: window.location.href,
      },
    }),
    [isOutOfStock, product, seoDescription],
  )

  useDocumentSeo({
    title: `${product.name}${product.brand ? ` — ${product.brand}` : ''} | Aromatic`,
    description: seoDescription,
    image: product.image,
    type: 'product',
    jsonLd: productJsonLd,
  })

  function prevSlide() {
    setSlideIndex((idx) => (idx === 0 ? gallery.length - 1 : idx - 1))
  }

  function nextSlide() {
    setSlideIndex((idx) => (idx === gallery.length - 1 ? 0 : idx + 1))
  }

  async function handleCartClick() {
    if (isOutOfStock || isSubmittingAction) return
    setIsSubmittingAction(true)
    try {
      await onAddToCart(product, 1)
    } finally {
      setIsSubmittingAction(false)
    }
  }

  async function handleBuyClick() {
    if (isOutOfStock || isSubmittingAction) return
    setIsSubmittingAction(true)
    try {
      await onBuyNow(product, 1)
    } finally {
      setIsSubmittingAction(false)
    }
  }

  return (
    <div className="pb-24 md:pb-2">
      {/* Top Bar: Back & Wishlist */}
      <div className="mb-5 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <button
            aria-label="Kembali ke katalog"
            className="inline-flex h-10 items-center gap-2 rounded-full bg-[#f4effa] px-3.5 text-xs font-bold text-[#181322] transition-colors hover:bg-[#e8ddf6]"
            onClick={onBack}
            type="button"
          >
            <Icon name="arrowLeft" size={18} />
            <span>Kembali</span>
          </button>

          <nav
            aria-label="Breadcrumb"
            className="hidden items-center gap-1.5 truncate text-xs text-[#7c7488] sm:flex"
          >
            <button
              className="hover:text-[#633e9e]"
              onClick={onBack}
              type="button"
            >
              Beranda
            </button>
            <span>/</span>
            <span className="uppercase">{getGenderLabel(product)}</span>
            <span>/</span>
            <span className="truncate font-semibold text-[#181322]">
              {product.name}
            </span>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          {onToggleCompare && (
            <button
              aria-label={
                isCompared
                  ? 'Hapus dari perbandingan'
                  : 'Tambah ke perbandingan'
              }
              aria-pressed={isCompared}
              className={`inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-xs font-bold transition-colors ${
                isCompared
                  ? 'bg-[#633e9e] text-white'
                  : 'bg-[#faf7fd] text-[#181322] hover:bg-[#f4effa] hover:text-[#633e9e]'
              }`}
              onClick={() => onToggleCompare(product)}
              type="button"
            >
              <Icon name="compare" size={16} />
              <span className="hidden sm:inline">
                {isCompared ? 'Dibandingkan' : 'Bandingkan'}
              </span>
            </button>
          )}

          <button
            aria-label={isWishlisted ? 'Hapus dari favorit' : 'Tambah ke favorit'}
            aria-pressed={isWishlisted}
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors ${
              isWishlisted
                ? 'bg-[#f4effa] text-[#633e9e]'
                : 'bg-[#faf7fd] text-[#181322] hover:bg-[#f4effa]'
            }`}
            onClick={() => onToggleWishlist(product.id)}
            type="button"
          >
            <Icon filled={isWishlisted} name="heart" size={20} />
          </button>
        </div>
      </div>

      {/* Main Responsive 2-Column Product Layout */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-10">
        {/* Interactive Image Carousel */}
        <div className="space-y-3">
          <div className="relative aspect-[4/3.8] w-full overflow-hidden rounded-[22px] bg-[#f4effa] sm:aspect-square">
            <img
              alt={`${product.name} tampilan ${slideIndex + 1}`}
              className="h-full w-full object-cover object-center transition-all duration-300"
              referrerPolicy="no-referrer"
              src={currentImage}
            />

            {gallery.length > 1 && (
              <>
                <button
                  aria-label="Gambar produk sebelumnya"
                  className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#181322] shadow-md transition-transform hover:scale-105 hover:bg-white"
                  onClick={prevSlide}
                  type="button"
                >
                  <Icon name="chevronLeft" size={18} strokeWidth={2} />
                </button>
                <button
                  aria-label="Gambar produk berikutnya"
                  className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#181322] shadow-md transition-transform hover:scale-105 hover:bg-white"
                  onClick={nextSlide}
                  type="button"
                >
                  <Icon name="chevronRight" size={18} strokeWidth={2} />
                </button>

                <div className="absolute inset-x-0 bottom-3 flex items-center justify-center gap-1.5">
                  {gallery.map((_, idx) => (
                    <button
                      key={idx}
                      aria-label={`Lihat gambar ${idx + 1}`}
                      className={`h-2 rounded-full transition-all ${
                        idx === slideIndex
                          ? 'w-4 bg-[#633e9e]'
                          : 'w-2 bg-white/75 hover:bg-white'
                      }`}
                      onClick={() => setSlideIndex(idx)}
                      type="button"
                    />
                  ))}
                </div>
              </>
            )}
          </div>

          {gallery.length > 1 && (
            <div className="hidden grid-cols-4 gap-2.5 sm:grid">
              {gallery.slice(0, 4).map((thumb, idx) => (
                <button
                  key={`${thumb}-${idx}`}
                  aria-label={`Pilih gambar ${idx + 1}`}
                  className={`aspect-square overflow-hidden rounded-xl border-2 transition-all ${
                    idx === slideIndex
                      ? 'border-[#633e9e] shadow-sm'
                      : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                  onClick={() => setSlideIndex(idx)}
                  type="button"
                >
                  <img
                    alt={`${product.name} mini ${idx + 1}`}
                    className="h-full w-full object-cover"
                    src={thumb}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Details Column */}
        <div className="flex flex-col justify-between">
          <div>
            {/* Brand & Stock badges */}
            <div className="mb-2.5 flex flex-wrap items-center gap-2">
              {product.brand && (
                <span className="rounded-full bg-[#f4effa] px-3 py-1 text-[11px] font-bold tracking-wider text-[#633e9e] uppercase">
                  {product.brand}
                </span>
              )}
              <span
                className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                  isOutOfStock
                    ? 'bg-[#fdf2f4] text-[#b42c47]'
                    : 'bg-[#f2f8f3] text-[#365b3d]'
                }`}
              >
                {isOutOfStock ? 'Stok Habis' : `Stok: ${product.stock}`}
              </span>
            </div>

            {/* Title + Price Row */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1
                  className="text-2xl font-extrabold tracking-tight text-[#181322] uppercase sm:text-3xl"
                  id="product-detail-title"
                >
                  {product.name}
                </h1>
                <p className="mt-1 text-xs font-bold tracking-wider text-[#633e9e] uppercase">
                  {product.fragrance_type || 'EAU DE PARFUM'}
                </p>
              </div>

              <div className="shrink-0 text-right">
                <strong className="block text-xl font-extrabold text-[#181322] sm:text-2xl">
                  {formatPrice(product.price)}
                </strong>
                <span className="mt-0.5 block text-xs font-medium text-[#7c7488]">
                  {product.volume_ml ? `${product.volume_ml} ml` : '50 ml'}
                </span>
              </div>
            </div>

            {/* Description */}
            <p className="mt-4 text-sm leading-relaxed text-[#5c5568]">
              {product.description ||
                'Aroma elegan dengan perpaduan bahan pilihan untuk menemani setiap momen spesial Anda.'}
            </p>

            {/* NOTES 3-Column Breakdown */}
            <div className="mt-6">
              <h2 className="text-xs font-extrabold tracking-wider text-[#181322] uppercase">
                KARAKTER AROMA
              </h2>
              <div className="mt-3 grid grid-cols-3 divide-x divide-[#ebe4f2] rounded-2xl border border-[#f2ecf9] bg-[#fcfbfe] py-3">
                <div className="flex flex-col items-start gap-1.5 px-2.5 sm:flex-row sm:items-center sm:gap-2.5 sm:px-3">
                  <NoteIllustration type="top" />
                  <div className="min-w-0">
                    <span className="block text-[9px] font-extrabold tracking-wider text-[#181322] uppercase">
                      AROMA ATAS
                    </span>
                    <span className="mt-0.5 block text-[11px] leading-snug text-[#6e677a]">
                      {notes.top}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col items-start gap-1.5 px-2.5 sm:flex-row sm:items-center sm:gap-2.5 sm:px-3">
                  <NoteIllustration type="heart" />
                  <div className="min-w-0">
                    <span className="block text-[9px] font-extrabold tracking-wider text-[#181322] uppercase">
                      AROMA TENGAH
                    </span>
                    <span className="mt-0.5 block text-[11px] leading-snug text-[#6e677a]">
                      {notes.heart}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col items-start gap-1.5 px-2.5 sm:flex-row sm:items-center sm:gap-2.5 sm:px-3">
                  <NoteIllustration type="base" />
                  <div className="min-w-0">
                    <span className="block text-[9px] font-extrabold tracking-wider text-[#181322] uppercase">
                      AROMA DASAR
                    </span>
                    <span className="mt-0.5 block text-[11px] leading-snug text-[#6e677a]">
                      {notes.base}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons (Floating on Mobile, Inline on Desktop) */}
          <div className="mt-6 pt-2">
            {/* Floating Action Bar on Mobile (< md), Inline Row on Desktop (md+) */}
            <div className="fixed inset-x-0 bottom-3 z-40 px-4 md:static md:z-auto md:px-0">
              <div className="mx-auto flex max-w-md items-center gap-2.5 rounded-[22px] border border-[#e6dcf3] bg-white/95 p-2.5 shadow-[0_14px_34px_rgba(24,19,34,0.22)] backdrop-blur-md md:max-w-none md:border-0 md:bg-transparent md:p-0 md:shadow-none md:backdrop-blur-none">
                <button
                  aria-label="Masukkan ke keranjang"
                  className="flex h-12 flex-1 items-center justify-center gap-1.5 rounded-2xl border border-[#6b43a8] bg-[#f4effa] px-3 text-xs font-bold tracking-wider text-[#633e9e] uppercase transition-colors hover:bg-[#eae0f6] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 sm:px-4 sm:text-sm"
                  disabled={isOutOfStock || isSubmittingAction}
                  onClick={handleCartClick}
                  type="button"
                >
                  <Icon name="cart" size={18} strokeWidth={1.8} />
                  <span>Keranjang</span>
                </button>

                <button
                  aria-label={
                    isOutOfStock
                      ? 'Stok habis'
                      : `Beli sekarang seharga ${formatPrice(product.price)}`
                  }
                  className="flex h-12 flex-[1.4] items-center justify-center gap-1.5 rounded-2xl bg-[#6b43a8] px-3 text-xs font-bold tracking-wide text-white uppercase shadow-[0_10px_24px_rgba(107,67,168,0.28)] transition-all hover:bg-[#57348f] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 sm:px-5 sm:text-sm"
                  disabled={isOutOfStock || isSubmittingAction}
                  onClick={handleBuyClick}
                  type="button"
                >
                  <Icon name="bag" size={18} strokeWidth={1.8} />
                  {isOutOfStock ? (
                    <span>Stok Habis</span>
                  ) : (
                    <span className="flex items-center gap-1.5 truncate">
                      <span>Beli</span>
                      <span aria-hidden="true" className="opacity-70">
                        •
                      </span>
                      <span className="tabular-nums">
                        {formatPrice(product.price)}
                      </span>
                    </span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section
          aria-labelledby="related-products-heading"
          className="mt-10 border-t border-[#f2ecf9] pt-7 sm:mt-12"
        >
          <h2
            className="text-sm font-extrabold tracking-wider text-[#181322] uppercase sm:text-base"
            id="related-products-heading"
          >
            AROMA LAINNYA
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {relatedProducts.map((item) => (
              <ProductCard
                isCompared={compareIds.includes(item.id)}
                isWishlisted={wishlistIds.includes(item.id)}
                key={item.id}
                onOpen={onProductOpen}
                onToggleCompare={onToggleCompare}
                onToggleWishlist={onToggleWishlist}
                product={item}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

export default function ProductDetailPage({
  catalogProducts,
  compareIds = [],
  onAddToCart,
  onBack,
  onBuyNow,
  onProductOpen,
  onToggleCompare,
  onToggleWishlist,
  productIdentifier,
  wishlistIds,
}) {
  const cachedProduct = useMemo(() => {
    const matchInCatalog = catalogProducts.find(
      (item) =>
        item.slug === productIdentifier ||
        String(item.id) === String(productIdentifier),
    )
    if (matchInCatalog) return matchInCatalog

    return (
      FALLBACK_PRODUCTS.find(
        (item) =>
          item.slug === productIdentifier ||
          String(item.id) === String(productIdentifier),
      ) || null
    )
  }, [catalogProducts, productIdentifier])

  const [fetchedState, setFetchedState] = useState({
    identifier: '',
    product: null,
    error: '',
  })

  useEffect(() => {
    if (cachedProduct || !productIdentifier) return undefined

    const controller = new AbortController()

    getProductByIdentifier(productIdentifier, controller.signal)
      .then((apiProduct) => {
        if (!controller.signal.aborted) {
          setFetchedState({
            identifier: productIdentifier,
            product: enrichProduct(apiProduct),
            error: '',
          })
        }
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setFetchedState({
            identifier: productIdentifier,
            product: null,
            error: requestError.message,
          })
        }
      })

    return () => controller.abort()
  }, [cachedProduct, productIdentifier])

  const resolvedProduct =
    cachedProduct ||
    (fetchedState.identifier === productIdentifier ? fetchedState.product : null)
  const isFetching =
    !cachedProduct && fetchedState.identifier !== productIdentifier
  const fetchError =
    !cachedProduct && fetchedState.identifier === productIdentifier
      ? fetchedState.error
      : ''

  if (isFetching) {
    return <ProductDetailSkeleton />
  }

  if (!resolvedProduct) {
    return <ProductNotFound fetchError={fetchError} onBack={onBack} />
  }

  const relatedPool =
    catalogProducts.length > 0 ? catalogProducts : FALLBACK_PRODUCTS
  const relatedProducts = relatedPool
    .filter((item) => item.id !== resolvedProduct.id)
    .slice(0, 4)

  return (
    <ProductDetailContent
      compareIds={compareIds}
      isCompared={compareIds.includes(resolvedProduct.id)}
      isWishlisted={wishlistIds.includes(resolvedProduct.id)}
      key={resolvedProduct.id}
      onAddToCart={onAddToCart}
      onBack={onBack}
      onBuyNow={onBuyNow}
      onProductOpen={onProductOpen}
      onToggleCompare={onToggleCompare}
      onToggleWishlist={onToggleWishlist}
      product={resolvedProduct}
      relatedProducts={relatedProducts}
      wishlistIds={wishlistIds}
    />
  )
}
