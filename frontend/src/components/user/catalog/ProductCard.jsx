import Icon from '../../admin/AdminIcon'
import ProductImage from './ProductImage'
import formatPrice from '../../admin/formatPrice'
import { getGenderLabel } from '../../../utils/catalogData'

export default function ProductCard({
  onAddToCart,
  onBuyNow,
  onOpen,
  product,
}) {
  const stockCount = Number(product?.stock) || 0
  const isOutOfStock = stockCount < 1

  return (
    <article className="group relative flex min-w-0 flex-col justify-between rounded-2xl border border-[#efeaf5] bg-white p-2.5 shadow-[0_4px_14px_rgba(24,19,34,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#dfd2ef] hover:shadow-[0_12px_28px_rgba(99,62,158,0.1)] sm:p-3.5">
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

      {/* Harga berada di atas tombol keranjang dan beli. */}
      <div className="mt-3 border-t border-[#f5f0fa] pt-2.5">
        <strong className="block truncate text-sm font-extrabold tabular-nums text-[#633e9e] sm:text-base">
          {formatPrice(product.price)}
        </strong>
        {(onAddToCart || onBuyNow) && (
          <div className="mt-2 flex gap-2">
            {onAddToCart && (
              <button
                aria-label={`Tambah ${product.name} ke keranjang`}
                className="inline-flex h-9 w-10 shrink-0 items-center justify-center rounded-xl border border-[#e3d7f3] bg-[#faf7fd] text-[#633e9e] transition-colors hover:border-[#633e9e] hover:bg-[#f3edf9] disabled:cursor-not-allowed disabled:opacity-45"
                disabled={isOutOfStock}
                onClick={() => onAddToCart(product, 1)}
                type="button"
              >
                <Icon name="cart" size={17} strokeWidth={1.9} />
              </button>
            )}
            {onBuyNow && (
              <button
                className="inline-flex h-9 flex-1 items-center justify-center rounded-xl bg-[#633e9e] px-3 text-xs font-bold text-white transition-colors hover:bg-[#4e2d83] disabled:cursor-not-allowed disabled:opacity-45"
                disabled={isOutOfStock}
                onClick={() => onBuyNow(product, 1)}
                type="button"
              >
                Beli
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  )
}
