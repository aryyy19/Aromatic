import { useQuery } from '@tanstack/react-query'
import { useProducts } from '../../utils/ProductContext'
import Icon from '../../components/admin/AdminIcon'
import formatPrice from '../../components/admin/formatPrice'
import ProductCard from '../../components/user/catalog/ProductCard'
import ProductImage from '../../components/user/catalog/ProductImage'
import useDocumentSeo from '../../utils/useDocumentSeo'

// Fungsi ProductDetailSkeleton menangani satu langkah pada fitur terkait.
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

// Fungsi ProductNotFound menangani satu langkah pada fitur terkait.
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

// Tampilkan informasi asli API tanpa spesifikasi dan klaim tambahan.
function ProductDetailContent({
  isAdmin = false, isCompared = false, isWishlisted,
  onAddToCart, onBack, onBuyNow, onOpenAdmin, onProductOpen,
  onToggleCompare, onToggleWishlist, product, relatedProducts,
}) {
  const isOutOfStock = (Number(product.stock) || 0) < 1
  const unitPrice = Number(product.price) || 0
  const genderLabels = { male: 'Pria', female: 'Wanita', unisex: 'Unisex' }
  // Label hanya menerjemahkan nilai database agar mudah dibaca.
  const productSpecs = [
    { label: 'Kategori', value: product.category?.name },
    { label: 'Brand', value: product.brand },
    { label: 'Target pengguna', value: genderLabels[product.target_gender] || product.target_gender },
    { label: 'Jenis parfum', value: product.fragrance_type },
    { label: 'Volume', value: product.volume_ml ? product.volume_ml + ' ml' : null },
    { label: 'Stok', value: product.stock == null ? null : String(product.stock) },
  ].filter((spec) => spec.value !== null && spec.value !== undefined && spec.value !== '')

  useDocumentSeo({
    title: product.name + ' | Aromatic',
    description: product.description || product.name,
    image: product.image,
    type: 'product',
  })


  return (
    <div className="pb-8">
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
            <span>{product.category?.name || 'Produk'}</span>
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

      <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-2 lg:gap-10">
        {/* Satu foto utama dari field image; foto kosong memakai placeholder. */}
        <div className="space-y-4">
          <div className="aspect-square overflow-hidden rounded-2xl border border-[#eae2f3] bg-white">
            {product.image ? (
              <img alt={product.name} className="h-full w-full object-contain p-5" src={product.image} referrerPolicy="no-referrer" />
            ) : (
              <ProductImage product={product} />
            )}
          </div>
        </div>
        <div className="space-y-5">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#181322] sm:text-3xl">{product.name}</h1>
            <strong className="mt-3 block text-2xl font-extrabold tabular-nums text-[#633e9e]">{formatPrice(unitPrice)}</strong>
          </div>
          <dl className="divide-y divide-[#f2ecf9] rounded-xl border border-[#eae2f3] px-4 text-sm">
            {productSpecs.map((spec) => (
              <div className="flex justify-between gap-4 py-2.5" key={spec.label}>
                <dt className="text-[#6e677a]">{spec.label}</dt>
                <dd className="text-right font-semibold text-[#181322]">{spec.value}</dd>
              </div>
            ))}
          </dl>
          {/* Jumlah dipilih pada pop-up saat tombol keranjang ditekan. */}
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
            <div className="flex flex-wrap gap-3">
              <button
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-[#633e9e] bg-[#f4effa] px-4 text-sm font-bold text-[#633e9e] hover:bg-[#eae0f6] disabled:cursor-not-allowed disabled:opacity-50"
                disabled={isOutOfStock}
                onClick={() => onAddToCart(product, 1)}
                type="button"
              >
                <Icon name="cart" size={17} />
                Keranjang
              </button>
              <button
                className="inline-flex h-11 flex-1 items-center justify-center rounded-xl bg-[#633e9e] px-4 text-sm font-bold text-white hover:bg-[#4e2d83] disabled:cursor-not-allowed disabled:opacity-50"
                disabled={isOutOfStock}
                onClick={() => onBuyNow(product, 1)}
                type="button"
              >
                Beli Sekarang
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Deskripsi membentang di bawah gambar dan tombol pembelian. */}
      {product.description && (
        <section className="mt-8 border-t border-[#eae2f3] pt-6" aria-labelledby="product-description-heading">
          <h2 className="text-sm font-bold text-[#181322]" id="product-description-heading">Deskripsi</h2>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#5c5568]">{product.description}</p>
        </section>
      )}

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
                key={item.id}
                onAddToCart={isAdmin ? undefined : onAddToCart}
                onBuyNow={isAdmin ? undefined : onBuyNow}
                onOpen={onProductOpen}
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
  const productApi = useProducts()
  // React Query mengelola request, cache, dan pembatalan saat produk berubah.
  const productQuery = useQuery({
    queryKey: ['product', productIdentifier],
    queryFn: ({ signal }) => productApi.getProductByIdentifier(productIdentifier, signal),
    enabled: Boolean(productIdentifier),
    staleTime: 30_000,
  })
  const resolvedProduct = productQuery.data
  const isFetching = productQuery.isPending
  const fetchError = productQuery.error?.message || ''

  if (isFetching) {
    return <ProductDetailSkeleton />
  }

  if (!resolvedProduct) {
    return <ProductNotFound fetchError={fetchError} onBack={onBack} />
  }

  const relatedProducts = catalogProducts
    .filter((item) => item.id !== resolvedProduct.id)
    .slice(0, 4)

  return (
    <ProductDetailContent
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
    />
  )
}
