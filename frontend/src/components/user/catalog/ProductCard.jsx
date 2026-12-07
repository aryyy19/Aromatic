import Icon from '../../shared/Icon'
import ProductImage from '../../shared/ProductImage'
import formatPrice from '../../../utils/formatPrice'
import { getGenderLabel } from '../../../utils/catalogData'

export default function ProductCard({
  compact = false,
  disabled = false,
  openButtonRef,
  onRemove,
  onAddToCart,
  onBuyNow,
  onOpen,
  product,
}) {
  const stockCount = Number(product?.stock) || 0
  const isOutOfStock = stockCount < 1

  if (compact) {
    return (
      <div className="relative min-w-0">
      <button ref={openButtonRef} disabled={disabled} type="button" onClick={() => onOpen(product)} aria-label={onRemove ? `Ganti ${product.name}` : `Pilih ${product.name}`} className={`flex w-full min-w-0 items-center gap-3 rounded-xl border border-[#e9e4ee] bg-white p-2.5 text-left transition hover:border-[#b9a2d3] hover:bg-[#fcfafd] focus-visible:outline-2 focus-visible:outline-[#633e9e] disabled:opacity-50 ${onRemove ? 'pr-8' : ''}`}>
        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-[#f5f0fa]">
          <ProductImage product={product} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[10px] text-[#7c7488]">{product.brand || 'Aromatic'}</p>
          <h3 className="line-clamp-2 text-xs font-semibold text-[#181322]">{product.name}</h3>
          <p className="mt-1 text-xs font-semibold text-[#633e9e]">{formatPrice(product.price)}</p>
          {isOutOfStock && <p className="text-[10px] text-[#7c7488]">Stok habis</p>}
        </div>
      </button>
      {onRemove && <button type="button" disabled={disabled} onClick={onRemove} aria-label={`Hapus ${product.name}`} className="absolute right-1 top-1 flex h-7 w-7 items-center justify-center rounded-full text-[#7c7488] hover:bg-[#f3edf9] hover:text-[#633e9e] disabled:opacity-50"><Icon name="close" size={14} /></button>}
      </div>
    )
  }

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
