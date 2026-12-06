import Icon from '../common/Icon'
import ProductImage from './ProductImage'
import formatPrice from '../common/formatPrice'
import { getGenderLabel } from '../../context/catalogData'

export default function ProductCard({
  isCompared = false,
  isWishlisted,
  onAddToCart,
  onOpen,
  onToggleCompare,
  onToggleWishlist,
  product,
}) {
  const stockCount = Number(product?.stock) || 0
  const isOutOfStock = stockCount < 1

  return (
    <article className="group relative flex min-w-0 flex-col justify-between rounded-2xl border border-[#efeaf5] bg-white p-2.5 shadow-[0_4px_14px_rgba(24,19,34,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#dfd2ef] hover:shadow-[0_12px_28px_rgba(99,62,158,0.1)] sm:p-3.5">
      {/* Top-right Action Pills: Compare & Wishlist */}
      <div className="absolute right-4 top-4 z-10 flex items-center gap-1.5 sm:right-5 sm:top-5">
        {onToggleCompare && (
          <button
            aria-label={
              isCompared
                ? `Hapus ${product.name} dari perbandingan`
                : `Bandingkan ${product.name}`
            }
            aria-pressed={isCompared}
            className={`flex h-7 w-7 items-center justify-center rounded-full shadow-xs transition-colors ${
              isCompared
                ? 'bg-[#633e9e] text-white'
                : 'bg-white/95 text-[#5c5568] hover:bg-[#f3edf9] hover:text-[#633e9e]'
            }`}
            onClick={() => onToggleCompare(product)}
            title={isCompared ? 'Dibandingkan' : 'Bandingkan parfum'}
            type="button"
          >
            <Icon name="compare" size={13} strokeWidth={1.9} />
          </button>
        )}

        {onToggleWishlist && (
          <button
            aria-label={
              isWishlisted
                ? `Hapus ${product.name} dari favorit`
                : `Tambahkan ${product.name} ke favorit`
            }
            aria-pressed={isWishlisted}
            className={`flex h-7 w-7 items-center justify-center rounded-full shadow-xs transition-colors ${
              isWishlisted
                ? 'bg-[#f3edf9] text-[#633e9e]'
                : 'bg-white/95 text-[#8c839b] hover:bg-[#f3edf9] hover:text-[#633e9e]'
            }`}
            onClick={() => onToggleWishlist(product.id)}
            type="button"
          >
            <Icon filled={isWishlisted} name="heart" size={14} strokeWidth={1.8} />
          </button>
        )}
      </div>

      {/* Product Image + Details Link */}
      <button
        aria-label={`Lihat detail ${product.name}`}
        className="flex w-full flex-col text-left"
        onClick={() => onOpen(product)}
        type="button"
      >
        <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#f5f0fa]">
          <ProductImage
            className="transition-transform duration-300 group-hover:scale-105"
            product={product}
          />

          {isOutOfStock ? (
            <span className="absolute left-2 top-2 rounded-full bg-[#181322]/80 px-2 py-0.5 text-[9px] font-bold tracking-wider text-white uppercase">
              Habis
            </span>
          ) : product.is_new_arrival ? (
            <span className="absolute left-2 top-2 rounded-full bg-white/95 px-2 py-0.5 text-[9px] font-bold tracking-wider text-[#633e9e] uppercase shadow-2xs">
              Baru
            </span>
          ) : null}
        </div>

        <p className="mt-2.5 truncate text-[10px] font-bold tracking-wider text-[#7c7488] uppercase">
          {product.brand || 'Aromatic'}
          {product.volume_ml ? ` • ${product.volume_ml} ml` : ''}
        </p>

        <h3 className="mt-0.5 line-clamp-1 text-xs font-extrabold text-[#181322] sm:text-sm">
          {product.name}
        </h3>

        <p className="mt-0.5 truncate text-[11px] text-[#6e677a]">
          {product.category?.name || getGenderLabel(product)}
        </p>
      </button>

      {/* Price + Quick Add to Cart Row */}
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#f5f0fa] pt-2.5">
        <button
          className="min-w-0 text-left"
          onClick={() => onOpen(product)}
          type="button"
        >
          <strong className="block truncate text-xs font-extrabold tabular-nums text-[#633e9e] sm:text-sm">
            {formatPrice(product.price)}
          </strong>
        </button>

        {onAddToCart && (
          <button
            aria-label={
              isOutOfStock
                ? `${product.name} stok habis`
                : `Tambah ${product.name} ke keranjang`
            }
            className="inline-flex h-8 shrink-0 items-center gap-1 rounded-xl border border-[#e3d7f3] bg-[#faf7fd] px-2.5 text-[11px] font-bold text-[#633e9e] transition-colors hover:border-[#633e9e] hover:bg-[#633e9e] hover:text-white disabled:cursor-not-allowed disabled:opacity-45"
            disabled={isOutOfStock}
            onClick={() => onAddToCart(product, 1)}
            type="button"
          >
            <Icon name="cart" size={14} strokeWidth={1.9} />
            <span className="hidden sm:inline">+ Keranjang</span>
          </button>
        )}
      </div>
    </article>
  )
}
