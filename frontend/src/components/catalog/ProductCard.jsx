import Icon from '../common/Icon'
import ProductImage from './ProductImage'
import formatPrice from '../common/formatPrice'
import { getGenderLabel } from '../../context/catalogData'

export default function ProductCard({
  isWishlisted,
  onOpen,
  onToggleWishlist,
  product,
}) {
  return (
    <article className="group flex min-w-0 flex-col rounded-2xl border border-[#efeaf5] bg-white p-2.5 shadow-[0_6px_18px_rgba(24,19,34,0.05)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#dfd2ef] hover:shadow-[0_12px_28px_rgba(99,62,158,0.1)] sm:p-3">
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
          {product.is_new_arrival && (
            <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[9px] font-bold tracking-wider text-[#633e9e] uppercase backdrop-blur-xs">
              Baru
            </span>
          )}
        </div>
        <h3 className="mt-2.5 truncate text-xs font-bold text-[#181322] sm:text-sm">
          {product.name}
        </h3>
        <p className="mt-0.5 truncate text-[10px] font-semibold tracking-wider text-[#7c7488] uppercase">
          {getGenderLabel(product)}
        </p>
      </button>

      <div className="mt-2.5 flex items-center justify-between gap-2 pt-0.5">
        <button
          className="text-left text-xs font-extrabold text-[#181322] sm:text-sm"
          onClick={() => onOpen(product)}
          type="button"
        >
          {formatPrice(product.price)}
        </button>
        <button
          aria-label={
            isWishlisted
              ? `Hapus ${product.name} dari favorit`
              : `Tambahkan ${product.name} ke favorit`
          }
          aria-pressed={isWishlisted}
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors ${
            isWishlisted
              ? 'bg-[#f3edf9] text-[#633e9e]'
              : 'text-[#8c839b] hover:bg-[#f3edf9] hover:text-[#633e9e]'
          }`}
          onClick={() => onToggleWishlist(product.id)}
          type="button"
        >
          <Icon filled={isWishlisted} name="heart" size={16} strokeWidth={1.8} />
        </button>
      </div>
    </article>
  )
}
