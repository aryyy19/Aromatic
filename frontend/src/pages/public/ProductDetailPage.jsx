import { useEffect, useMemo, useState } from 'react'
import Icon from '../../components/common/Icon'
import formatPrice from '../../components/common/formatPrice'
import NoteIllustration from '../../components/catalog/NoteIllustration'
import ProductCard from '../../components/catalog/ProductCard'
import ProductImage from '../../components/catalog/ProductImage'
import { getProductByIdentifier } from '../../api/catalogApi'
import {
  enrichProduct,
  FALLBACK_PRODUCTS,
  getGenderLabel,
} from '../../context/catalogData'
import useDocumentSeo from '../../utils/useDocumentSeo'

const DETAIL_TABS = [
  { id: 'description', label: 'Detail Produk' },
  { id: 'notes', label: 'Karakter Aroma' },
  { id: 'shipping', label: 'Pengiriman & Garansi' },
]

function ProductDetailSkeleton() {
  useDocumentSeo({
    title: 'Memuat Detail Parfum... | Aromatic',
  })

  return (
    <div className="animate-pulse space-y-6">
      <div className="h-9 w-48 rounded-full bg-[#f3edf9]" />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.05fr_1fr]">
        <div className="aspect-square rounded-2xl bg-[#f3edf9]" />
        <div className="space-y-4">
          <div className="h-7 w-2/3 rounded bg-[#f3edf9]" />
          <div className="h-4 w-1/3 rounded bg-[#f7f3fb]" />
          <div className="h-24 w-full rounded-2xl bg-[#f3edf9]" />
          <div className="h-28 w-full rounded-2xl bg-[#f7f3fb]" />
          <div className="h-12 w-full rounded-2xl bg-[#f3edf9]" />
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
  isAdmin = false,
  isCompared = false,
  isWishlisted,
  onAddToCart,
  onBack,
  onBuyNow,
  onOpenAdmin,
  onProductOpen,
  onToggleCompare,
  onToggleWishlist,
  product,
  relatedProducts,
  wishlistIds,
}) {
  const [slideIndex, setSlideIndex] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [activeInfoTab, setActiveInfoTab] = useState('description')
  const [isSubmittingAction, setIsSubmittingAction] = useState(false)
  const [addedNotice, setAddedNotice] = useState('')

  const gallery = useMemo(() => {
    if (Array.isArray(product.gallery) && product.gallery.length > 0) {
      return product.gallery
    }
    return product.image ? [product.image] : []
  }, [product.gallery, product.image])

  const currentImage = gallery[slideIndex] || product.image || ''
  const maxStock = Math.max(0, Number(product.stock) || 0)
  const isOutOfStock = maxStock < 1
  const safeQuantity = isOutOfStock ? 1 : Math.min(quantity, maxStock)
  const unitPrice = Number(product.price) || 0
  const subtotalPrice = unitPrice * safeQuantity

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
        price: unitPrice,
        priceCurrency: unitPrice >= 1000 ? 'IDR' : 'USD',
        availability: isOutOfStock
          ? 'https://schema.org/OutOfStock'
          : 'https://schema.org/InStock',
        url: window.location.href,
      },
    }),
    [isOutOfStock, product, seoDescription, unitPrice],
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
    setAddedNotice('')
    try {
      const ok = await onAddToCart(product, safeQuantity)
      if (ok !== false) {
        setAddedNotice(`${safeQuantity} × ${product.name} masuk ke keranjang.`)
      }
    } finally {
      setIsSubmittingAction(false)
    }
  }

  async function handleBuyClick() {
    if (isOutOfStock || isSubmittingAction) return
    setIsSubmittingAction(true)
    try {
      await onBuyNow(product, safeQuantity)
    } finally {
      setIsSubmittingAction(false)
    }
  }

  const productSpecs = [
    { label: 'Brand', value: product.brand || 'Aromatic' },
    { label: 'Kategori', value: product.category?.name || 'Parfum' },
    { label: 'Jenis Aroma', value: product.fragrance_type || 'Eau de Parfum' },
    { label: 'Ukuran Botol', value: product.volume_ml ? `${product.volume_ml} ml` : '100 ml' },
    { label: 'Target Pengguna', value: getGenderLabel(product) },
    { label: 'Ketersediaan Stok', value: isOutOfStock ? 'Habis' : `${maxStock} botol siap kirim` },
  ]

  return (
    <div className="pb-44 md:pb-8">
      {/* Breadcrumb & Quick Actions */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#f2ecf9] pb-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            aria-label="Kembali ke katalog"
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-[#eae2f3] bg-white px-3.5 text-xs font-bold text-[#181322] transition-colors hover:bg-[#f4effa]"
            onClick={onBack}
            type="button"
          >
            <Icon name="arrowLeft" size={16} />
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
            <span>{product.category?.name || getGenderLabel(product)}</span>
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
              className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs font-bold transition-colors ${
                isCompared
                  ? 'border-[#633e9e] bg-[#633e9e] text-white'
                  : 'border-[#eae2f3] bg-white text-[#181322] hover:bg-[#f4effa] hover:text-[#633e9e]'
              }`}
              onClick={() => onToggleCompare(product)}
              type="button"
            >
              <Icon name="compare" size={15} />
              <span>{isCompared ? 'Dibandingkan' : 'Bandingkan'}</span>
            </button>
          )}

          {!isAdmin && onToggleWishlist && (
            <button
              aria-label={isWishlisted ? 'Hapus dari favorit' : 'Tambah ke favorit'}
              aria-pressed={isWishlisted}
              className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs font-bold transition-colors ${
                isWishlisted
                  ? 'border-[#e0cff3] bg-[#f4effa] text-[#633e9e]'
                  : 'border-[#eae2f3] bg-white text-[#181322] hover:bg-[#f4effa]'
              }`}
              onClick={() => onToggleWishlist(product.id)}
              type="button"
            >
              <Icon filled={isWishlisted} name="heart" size={16} />
              <span className="hidden sm:inline">
                {isWishlisted ? 'Difavoritkan' : 'Favorit'}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Main E-Commerce 2-Column Product Showcase */}
      <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[1.02fr_1fr] lg:gap-10">
        {/* Left Column: Sticky Product Gallery */}
        <div className="space-y-3 lg:sticky lg:top-24">
          <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-[#eae2f3] bg-[#faf7fd]">
            <ProductImage
              className="object-cover object-center transition-all duration-300"
              product={product}
              src={currentImage}
            />

            {gallery.length > 1 && (
              <>
                <span className="absolute left-3 top-3 rounded-full bg-[#181322]/75 px-2.5 py-1 text-[11px] font-bold tabular-nums text-white backdrop-blur-xs">
                  {slideIndex + 1} / {gallery.length}
                </span>

                <button
                  aria-label="Gambar produk sebelumnya"
                  className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-[#181322] shadow-md transition-transform hover:scale-105"
                  onClick={prevSlide}
                  type="button"
                >
                  <Icon name="chevronLeft" size={18} strokeWidth={2} />
                </button>
                <button
                  aria-label="Gambar produk berikutnya"
                  className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-[#181322] shadow-md transition-transform hover:scale-105"
                  onClick={nextSlide}
                  type="button"
                >
                  <Icon name="chevronRight" size={18} strokeWidth={2} />
                </button>
              </>
            )}
          </div>

          {gallery.length > 1 && (
            <div className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1 sm:grid sm:grid-cols-5 sm:overflow-visible">
              {gallery.slice(0, 5).map((thumb, idx) => (
                <button
                  aria-label={`Pilih gambar ${idx + 1}`}
                  className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 bg-[#faf7fd] transition-all sm:aspect-square sm:h-auto sm:w-auto ${
                    idx === slideIndex
                      ? 'border-[#633e9e] shadow-xs'
                      : 'border-[#eae2f3] opacity-75 hover:opacity-100'
                  }`}
                  key={`${thumb}-${idx}`}
                  onClick={() => setSlideIndex(idx)}
                  type="button"
                >
                  <ProductImage product={product} src={thumb} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: E-Commerce Purchase Panel */}
        <div className="space-y-5">
          {/* Badges + Title */}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              {product.brand && (
                <span className="rounded-full bg-[#f4effa] px-3 py-1 text-[11px] font-bold tracking-wider text-[#633e9e] uppercase">
                  {product.brand}
                </span>
              )}
              <span className="rounded-full border border-[#eae2f3] bg-white px-3 py-1 text-[11px] font-semibold text-[#5c5568]">
                {product.category?.name || getGenderLabel(product)}
              </span>
              <span
                className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                  isOutOfStock
                    ? 'bg-[#fdf2f4] text-[#b42c47]'
                    : maxStock <= 5
                      ? 'bg-[#fff7e6] text-[#9a6700]'
                      : 'bg-[#eefaf1] text-[#24663b]'
                }`}
              >
                {isOutOfStock
                  ? 'Stok Habis'
                  : maxStock <= 5
                    ? `Sisa ${maxStock} unit`
                    : `Stok Tersedia (${maxStock})`}
              </span>
            </div>

            <h1
              className="mt-3 text-2xl font-extrabold tracking-tight text-[#181322] sm:text-3xl"
              id="product-detail-title"
            >
              {product.name}
            </h1>

            <p className="mt-1 text-xs font-semibold text-[#6e677a] sm:text-sm">
              {product.fragrance_type || 'Eau de Parfum'} •{' '}
              {product.volume_ml ? `${product.volume_ml} ml` : '100 ml'} •{' '}
              {getGenderLabel(product)}
            </p>
          </div>

          {/* Highlighted E-Commerce Price Box */}
          <div className="rounded-2xl border border-[#eae2f3] bg-[#faf7fd] px-5 py-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <span className="block text-[11px] font-bold tracking-wider text-[#7c7488] uppercase">
                  Harga Resmi
                </span>
                <strong className="mt-0.5 block text-2xl font-extrabold tabular-nums text-[#633e9e] sm:text-3xl">
                  {formatPrice(unitPrice)}
                </strong>
              </div>
              <span className="rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-[#181322] shadow-2xs">
                Botol {product.volume_ml ? `${product.volume_ml} ml` : '100 ml'}
              </span>
            </div>
            <p className="mt-2.5 flex items-center gap-1.5 text-xs text-[#5c5568]">
              <Icon className="shrink-0 text-[#365b3d]" name="check" size={14} />
              <span>Produk 100% original & siap dikirim dengan bubble wrap tebal</span>
            </p>
          </div>

          {/* Highlighted Notes Quick Preview */}
          <div className="grid grid-cols-3 gap-2.5">
            {[
              { title: 'Top Notes', value: notes.top, type: 'top' },
              { title: 'Middle Notes', value: notes.heart, type: 'heart' },
              { title: 'Base Notes', value: notes.base, type: 'base' },
            ].map((note) => (
              <div
                className="rounded-xl border border-[#eae2f3] bg-white p-3"
                key={note.title}
              >
                <div className="flex items-center gap-1.5">
                  <NoteIllustration type={note.type} />
                  <span className="text-[10px] font-extrabold tracking-wider text-[#633e9e] uppercase">
                    {note.title}
                  </span>
                </div>
                <p className="mt-1.5 line-clamp-2 text-xs leading-snug font-medium text-[#181322]">
                  {note.value}
                </p>
              </div>
            ))}
          </div>

          {/* Marketplace Trust Badges */}
          <div className="grid grid-cols-3 gap-2.5 text-center">
            {[
              { icon: 'shield', label: '100% Original', sub: 'Garansi resmi' },
              { icon: 'package', label: 'Packing Aman', sub: 'Bubble wrap tebal' },
              { icon: 'sparkles', label: 'Siap Dikirim', sub: 'Proses hari kerja' },
            ].map((item) => (
              <div
                className="rounded-xl border border-[#eae2f3] bg-white px-2.5 py-3"
                key={item.label}
              >
                <span className="mx-auto flex h-8 w-8 items-center justify-center rounded-lg bg-[#f4effa] text-[#633e9e]">
                  <Icon name={item.icon} size={16} />
                </span>
                <p className="mt-1.5 text-[11px] font-bold text-[#181322]">
                  {item.label}
                </p>
                <p className="text-[10px] text-[#6e677a]">{item.sub}</p>
              </div>
            ))}
          </div>

          {/* Floating Sticky Quantity Selector + Purchase Actions Dock (Customer Only) */}
          {isAdmin ? (
            <div className="rounded-2xl border border-[#dfd3ef] bg-[#faf7fd] p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#181322] text-white">
                  <Icon name="shield" size={18} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-extrabold tracking-wide text-[#181322] uppercase">
                    Mode Pratinjau Admin
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#6e677a]">
                    Akun admin tidak dapat membeli produk atau memasukkan barang ke keranjang. Anda dapat mengelola produk ini melalui Panel Admin.
                  </p>
                  {onOpenAdmin && (
                    <button
                      className="mt-3 inline-flex h-10 items-center gap-2 rounded-xl bg-[#181322] px-4 text-xs font-bold tracking-wider text-white uppercase transition-colors hover:bg-[#2a213b]"
                      onClick={onOpenAdmin}
                      type="button"
                    >
                      <Icon name="shield" size={15} />
                      <span>Kelola di Panel Admin</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="fixed inset-x-3 bottom-3 z-40 mx-auto max-w-lg rounded-2xl border border-[#dfd3ef] bg-white/95 p-3.5 shadow-[0_16px_40px_rgba(24,19,34,0.22)] backdrop-blur-md md:sticky md:inset-x-auto md:bottom-4 md:z-30 md:max-w-none md:p-5 md:shadow-[0_14px_32px_rgba(24,19,34,0.12)]">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="block text-[11px] font-extrabold tracking-wide text-[#181322] uppercase sm:text-xs">
                    Atur Jumlah Pembelian
                  </span>
                  <span className="mt-0.5 block truncate text-[11px] text-[#6e677a] sm:text-xs">
                    {isOutOfStock
                      ? 'Stok produk sedang kosong'
                      : `Maks. pembelian ${maxStock} botol`}
                  </span>
                </div>

                <div className="flex shrink-0 items-center rounded-xl border border-[#dfd3ef] bg-[#faf7fd] p-1">
                  <button
                    aria-label="Kurangi jumlah"
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[#181322] transition-colors hover:bg-white disabled:opacity-40"
                    disabled={isOutOfStock || safeQuantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    type="button"
                  >
                    <Icon name="minus" size={15} />
                  </button>
                  <span className="min-w-9 text-center text-sm font-extrabold tabular-nums text-[#181322]">
                    {safeQuantity}
                  </span>
                  <button
                    aria-label="Tambah jumlah"
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[#181322] transition-colors hover:bg-white disabled:opacity-40"
                    disabled={isOutOfStock || safeQuantity >= maxStock}
                    onClick={() => setQuantity((q) => Math.min(maxStock, q + 1))}
                    type="button"
                  >
                    <Icon name="plus" size={15} />
                  </button>
                </div>
              </div>

              {addedNotice && (
                <p
                  className="mt-2.5 rounded-xl bg-[#eefaf1] px-3 py-1.5 text-xs font-semibold text-[#24663b]"
                  role="status"
                >
                  {addedNotice}
                </p>
              )}

              <div className="mt-3 flex items-center gap-2.5">
                <button
                  aria-label="Masukkan ke keranjang"
                  className="flex h-11 flex-[0.9] items-center justify-center gap-1.5 rounded-xl border border-[#6b43a8] bg-[#f4effa] px-2.5 text-[11px] font-bold tracking-wide text-[#633e9e] uppercase transition-colors hover:bg-[#eae0f6] disabled:cursor-not-allowed disabled:opacity-50 sm:h-12 sm:flex-1 sm:px-4 sm:text-sm"
                  disabled={isOutOfStock || isSubmittingAction}
                  onClick={handleCartClick}
                  type="button"
                >
                  <Icon name="cart" size={16} strokeWidth={1.8} />
                  <span>+ Keranjang</span>
                </button>

                <button
                  aria-label={
                    isOutOfStock
                      ? 'Stok habis'
                      : `Beli sekarang seharga ${formatPrice(subtotalPrice)}`
                  }
                  className="flex h-11 min-w-0 flex-[1.55] items-center justify-center gap-1.5 rounded-xl bg-[#6b43a8] px-3 text-[11px] font-bold tracking-wide text-white uppercase shadow-[0_8px_20px_rgba(107,67,168,0.24)] transition-all hover:bg-[#57348f] disabled:cursor-not-allowed disabled:opacity-50 sm:h-12 sm:flex-[1.5] sm:px-5 sm:text-sm"
                  disabled={isOutOfStock || isSubmittingAction}
                  onClick={handleBuyClick}
                  type="button"
                >
                  <Icon className="shrink-0" name="bag" size={16} strokeWidth={1.8} />
                  {isOutOfStock ? (
                    <span>Stok Habis</span>
                  ) : (
                    <span className="flex min-w-0 items-center gap-1 truncate">
                      <span className="shrink-0">Beli Sekarang</span>
                      <span aria-hidden="true" className="opacity-70">
                        •
                      </span>
                      <span className="truncate tabular-nums">
                        {formatPrice(subtotalPrice)}
                      </span>
                    </span>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* E-Commerce Tabbed Product Details & Specifications */}
      <section className="mt-10 overflow-hidden rounded-2xl border border-[#eae2f3] bg-white">
        <div
          aria-label="Informasi detail produk"
          className="flex gap-1 overflow-x-auto border-b border-[#eae2f3] bg-[#faf7fd] px-4 pt-3 sm:px-6"
          role="tablist"
        >
          {DETAIL_TABS.map((tab) => {
            const isActive = activeInfoTab === tab.id
            return (
              <button
                aria-selected={isActive}
                className={`shrink-0 rounded-t-xl border-b-2 px-4 py-2.5 text-xs font-bold tracking-wide transition-colors sm:text-sm ${
                  isActive
                    ? 'border-[#633e9e] bg-white text-[#633e9e]'
                    : 'border-transparent text-[#6e677a] hover:text-[#181322]'
                }`}
                key={tab.id}
                onClick={() => setActiveInfoTab(tab.id)}
                role="tab"
                type="button"
              >
                {tab.label}
              </button>
            )
          })}
        </div>

        <div className="p-5 sm:p-6">
          {activeInfoTab === 'description' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.25fr_1fr]">
              <div>
                <h2 className="text-sm font-extrabold tracking-wider text-[#181322] uppercase">
                  Deskripsi Parfum
                </h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#4f485c]">
                  {product.description ||
                    'Aroma elegan dengan perpaduan bahan pilihan untuk menemani setiap momen spesial Anda.'}
                </p>
              </div>

              <div>
                <h2 className="text-sm font-extrabold tracking-wider text-[#181322] uppercase">
                  Spesifikasi Produk
                </h2>
                <dl className="mt-3 divide-y divide-[#f2ecf9] rounded-xl border border-[#eae2f3] bg-[#fcfbfe] text-xs sm:text-sm">
                  {productSpecs.map((spec) => (
                    <div
                      className="flex items-center justify-between gap-4 px-4 py-2.5"
                      key={spec.label}
                    >
                      <dt className="text-[#6e677a]">{spec.label}</dt>
                      <dd className="text-right font-semibold text-[#181322]">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          )}

          {activeInfoTab === 'notes' && (
            <div>
              <h2 className="text-sm font-extrabold tracking-wider text-[#181322] uppercase">
                Piramida Lapisan Aroma
              </h2>
              <p className="mt-1 text-xs text-[#6e677a]">
                Komposisi aroma berkembang dari semprotan pertama hingga jejak akhir di kulit.
              </p>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {[
                  {
                    type: 'top',
                    title: 'Aroma Atas (Top Notes)',
                    desc: 'Kesan segar pertama yang tercium dalam 15 menit awal.',
                    value: notes.top,
                  },
                  {
                    type: 'heart',
                    title: 'Aroma Tengah (Heart Notes)',
                    desc: 'Karakter inti parfum yang bertahan 2–4 jam pemakaian.',
                    value: notes.heart,
                  },
                  {
                    type: 'base',
                    title: 'Aroma Dasar (Base Notes)',
                    desc: 'Jejak hangat penutup yang melekat paling lama.',
                    value: notes.base,
                  },
                ].map((layer) => (
                  <div
                    className="rounded-xl border border-[#eae2f3] bg-[#fcfbfe] p-4"
                    key={layer.title}
                  >
                    <div className="flex items-center gap-2.5">
                      <NoteIllustration type={layer.type} />
                      <h3 className="text-xs font-extrabold tracking-wide text-[#181322] uppercase">
                        {layer.title}
                      </h3>
                    </div>
                    <p className="mt-2.5 text-sm font-bold text-[#633e9e]">
                      {layer.value}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#6e677a]">
                      {layer.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeInfoTab === 'shipping' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[#eae2f3] bg-[#fcfbfe] p-4">
                <h3 className="text-xs font-extrabold tracking-wider text-[#181322] uppercase">
                  Standar Pengemasan & Pengiriman
                </h3>
                <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#5c5568] sm:text-sm">
                  <li>• Botol parfum dilapisi bubble wrap berlapis dan kardus kokoh.</li>
                  <li>• Pesanan terkonfirmasi diproses pada hari kerja yang sama.</li>
                  <li>• Tersedia opsi pembayaran QRIS, Transfer Bank, dan COD.</li>
                </ul>
              </div>
              <div className="rounded-xl border border-[#eae2f3] bg-[#fcfbfe] p-4">
                <h3 className="text-xs font-extrabold tracking-wider text-[#181322] uppercase">
                  Tips Penyimpanan Parfum
                </h3>
                <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#5c5568] sm:text-sm">
                  <li>• Simpan botol di tempat sejuk dan terhindar dari sinar matahari langsung.</li>
                  <li>• Tutup rapat setelah digunakan agar ketahanan aroma tetap optimal.</li>
                  <li>• Semprotkan di titik nadi (pergelangan tangan & leher) setelah mandi.</li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section
          aria-labelledby="related-products-heading"
          className="mt-10 border-t border-[#f2ecf9] pt-7 sm:mt-12"
        >
          <div className="flex items-center justify-between gap-3">
            <h2
              className="text-sm font-extrabold tracking-wider text-[#181322] uppercase sm:text-base"
              id="related-products-heading"
            >
              Rekomendasi Parfum Lainnya
            </h2>
            <button
              className="text-xs font-bold text-[#633e9e] hover:underline"
              onClick={onBack}
              type="button"
            >
              Lihat semua katalog
            </button>
          </div>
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
  isAdmin = false,
  onAddToCart,
  onBack,
  onBuyNow,
  onOpenAdmin,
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
      isAdmin={isAdmin}
      isCompared={compareIds.includes(resolvedProduct.id)}
      isWishlisted={wishlistIds.includes(resolvedProduct.id)}
      key={resolvedProduct.id}
      onAddToCart={onAddToCart}
      onBack={onBack}
      onBuyNow={onBuyNow}
      onOpenAdmin={onOpenAdmin}
      onProductOpen={onProductOpen}
      onToggleCompare={onToggleCompare}
      onToggleWishlist={onToggleWishlist}
      product={resolvedProduct}
      relatedProducts={relatedProducts}
      wishlistIds={wishlistIds}
    />
  )
}
