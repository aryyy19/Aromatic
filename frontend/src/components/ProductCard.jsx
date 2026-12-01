import Icon from './Icon'
import ProductImage from './ProductImage'
import formatPrice from '../utils/formatPrice'

export default function ProductCard({ onAdd, onOpen, product }) {
  return (
    <article className="min-w-0 rounded-2xl border border-[#efe5db] bg-[#fffdf9] p-3 shadow-[0_2px_8px_rgba(70,49,32,0.05)]">
      <button
        aria-label={`Lihat detail ${product.name}`}
        className="flex w-full flex-col items-stretch bg-transparent p-0 text-left"
        onClick={() => onOpen(product)}
        type="button"
      >
        <span className="block aspect-square overflow-hidden rounded-xl bg-[#f5e7db]">
          <ProductImage className="h-full" product={product} />
        </span>
        <span className="mt-3 overflow-hidden text-ellipsis whitespace-nowrap text-xs font-semibold text-[#332820] sm:text-sm">
          {product.name}
        </span>
        <span className="mt-1 overflow-hidden text-ellipsis whitespace-nowrap text-xs text-[#81766c]">
          {product.brand}
        </span>
      </button>
      <div className="mt-3 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <strong className="block overflow-hidden text-ellipsis whitespace-nowrap text-xs font-semibold text-[#332820] sm:text-sm">
            {formatPrice(product.price)}
          </strong>
          {product.volume_ml && (
            <small className="mt-1 block text-xs text-[#81766c]">
              {product.volume_ml} ml
            </small>
          )}
        </div>
        <button
          aria-label={`Tambah ${product.name} ke keranjang`}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#d8793f] text-white transition-colors hover:bg-[#b85f2f] disabled:cursor-not-allowed disabled:opacity-50"
          disabled={product.stock < 1}
          onClick={() => onAdd(product)}
          type="button"
        >
          <Icon name={product.stock > 0 ? 'plus' : 'close'} size={18} />
        </button>
      </div>
    </article>
  )
}
