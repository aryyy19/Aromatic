import Icon from './Icon'
import ProductImage from './ProductImage'
import formatPrice from '../utils/formatPrice'

export default function ProductDetailModal({ onAddToCart, onClose, product }) {
  if (!product) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#1f1b16]/45 p-4 sm:p-8"
      onClick={onClose}
      role="presentation"
    >
      <section
        aria-labelledby="product-detail-title"
        aria-modal="true"
        className="relative my-auto grid max-h-[92vh] w-full max-w-[880px] grid-cols-1 gap-6 overflow-y-auto rounded-2xl border border-[#d9d2c7] bg-[#fdfbf7] p-6 shadow-[0_8px_24px_rgba(31,27,22,0.08)] sm:grid-cols-2 sm:gap-8 sm:p-8"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
      >
        <button
          aria-label="Tutup detail parfum"
          className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-lg border border-[#d9d2c7] bg-[#fdfbf7] text-[#5e554a] hover:bg-[#efe9df]"
          onClick={onClose}
          type="button"
        >
          <Icon name="close" />
        </button>
        <ProductImage
          className="aspect-square max-h-[400px] rounded-lg object-cover sm:h-full sm:max-h-none"
          product={product}
        />
        <div className="flex flex-col justify-center">
          <span className="text-sm text-[#5e554a]">
            {product.category?.name || product.fragrance_type}
          </span>
          <h2
            className="mb-0 mt-2 font-serif text-3xl font-normal leading-tight text-[#1f1b16]"
            id="product-detail-title"
          >
            {product.name}
          </h2>
          <p className="mb-0 mt-2 text-sm text-[#5e554a]">{product.brand}</p>
          <p className="mb-0 mt-6 text-base leading-7 text-[#5e554a]">
            {product.description || 'Deskripsi parfum akan segera tersedia.'}
          </p>
          <dl className="my-6 grid grid-cols-2 gap-4 border-y border-[#d9d2c7] py-6">
            <div>
              <dt className="text-sm text-[#5e554a]">Karakter aroma</dt>
              <dd className="mb-0 mt-1 text-sm font-medium text-[#1f1b16]">
                {product.fragrance_type}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-[#5e554a]">Untuk</dt>
              <dd className="mb-0 mt-1 text-sm font-medium text-[#1f1b16]">
                {product.target_gender}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-[#5e554a]">Isi</dt>
              <dd className="mb-0 mt-1 text-sm font-medium text-[#1f1b16]">
                {product.volume_ml ? `${product.volume_ml} ml` : '—'}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-[#5e554a]">Ketersediaan</dt>
              <dd className="mb-0 mt-1 text-sm font-medium text-[#1f1b16]">
                {product.stock > 0 ? `${product.stock} tersedia` : 'Stok habis'}
              </dd>
            </div>
          </dl>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <strong className="text-lg font-medium text-[#1f1b16]">
              {formatPrice(product.price)}
            </strong>
            <button
              className="flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#8b4926] px-5 text-sm font-medium text-white transition-colors hover:bg-[#713a20] disabled:cursor-not-allowed disabled:opacity-50"
              disabled={product.stock < 1}
              onClick={() => onAddToCart(product)}
              type="button"
            >
              <Icon name="bag" size={18} />
              {product.stock > 0 ? 'Tambah ke keranjang' : 'Stok habis'}
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
