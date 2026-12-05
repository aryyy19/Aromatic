import Icon from '../shared/Icon'
import ProductImage from './ProductImage'
import formatPrice from '../shared/formatPrice'
import { getGenderLabel } from '../../utils/catalogData'

export default function ProductCard({
  isCompared = false,
  onAddToCart,
  onBuyNow,
  onOpen,
  onToggleCompare,
  product,
}) {
  const isOutOfStock = Number(product.stock) < 1
  const categoryLabel = product.category?.name || getGenderLabel(product)

  return (
    <article className="relative flex min-w-0 flex-col rounded-2xl border border-[#efeaf5] bg-white p-3 shadow-[0_4px_14px_rgba(24,19,34,0.04)] transition-colors hover:border-[#d8c8ee]">
      {/* Tombol bandingkan produk */}
      {onToggleCompare && (
        <button
          aria-label={
            isCompared
              ? `Hapus ${product.name} dari perbandingan`
              : `Bandingkan ${product.name}`
          }
          aria-pressed={isCompared}
          className={`absolute right-4 top-4 z-10 flex h-7 w-7 items-center justify-center rounded-full shadow-xs transition-colors ${
            isCompared
              ? 'bg-[#633e9e] text-white'
              : 'bg-white/90 text-[#5c5568] hover:bg-[#f3edf9] hover:text-[#633e9e]'
          }`}
          onClick={() => onToggleCompare(product)}
          title={isCompared ? 'Dibandingkan' : 'Bandingkan parfum'}
          type="button"
        >
          <Icon name="compare" size={14} strokeWidth={1.9} />
        </button>
      )}

      {/* Klik gambar atau judul untuk membuka detail produk */}
      <button
        aria-label={`Lihat detail ${product.name}`}
        className="flex w-full flex-1 flex-col text-left"
        onClick={() => onOpen(product)}
        type="button"
      >
        <div className="aspect-square w-full overflow-hidden rounded-xl bg-[#f5f0fa]">
          <ProductImage product={product} />
        </div>
        <h3 className="mt-3 truncate text-sm font-bold text-[#181322]">
          {product.name}
        </h3>
        <p className="mt-0.5 truncate text-xs text-[#6e677a]">
          {categoryLabel}
        </p>
        <strong className="mt-1.5 block text-sm font-extrabold text-[#181322]">
          {formatPrice(product.price)}
        </strong>
      </button>

      {/* Tombol Keranjang & Beli Sekarang */}
      <div className="mt-3 flex items-center gap-2 pt-1">
        {onAddToCart && (
          <button
            aria-label={`Masukkan ${product.name} ke keranjang`}
            className="flex h-9 w-10 shrink-0 items-center justify-center rounded-xl border border-[#dfd2ef] bg-[#f4effa] text-[#633e9e] transition-colors hover:bg-[#eae0f6] disabled:cursor-not-allowed disabled:opacity-50"
            disabled={isOutOfStock}
            onClick={() => onAddToCart(product, 1)}
            title={isOutOfStock ? 'Stok habis' : 'Tambah ke keranjang'}
            type="button"
          >
            <Icon name="cart" size={16} strokeWidth={1.9} />
          </button>
        )}

        {onBuyNow && (
          <button
            className="flex h-9 flex-1 items-center justify-center rounded-xl bg-[#6b43a8] px-3 text-xs font-bold text-white transition-colors hover:bg-[#57348f] disabled:cursor-not-allowed disabled:opacity-50"
            disabled={isOutOfStock}
            onClick={() => onBuyNow(product, 1)}
            type="button"
          >
            {isOutOfStock ? 'Habis' : 'Beli Sekarang'}
          </button>
        )}
      </div>
    </article>
  )
}
