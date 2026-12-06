import { useEffect, useState } from 'react'
import Icon from '../common/Icon'
import NoteIllustration from './NoteIllustration'
import formatPrice from '../common/formatPrice'

export default function ProductDetailModal({
  isWishlisted,
  onAddToCart,
  onClose,
  onToggleWishlist,
  product,
}) {
  const [quantity, setQuantity] = useState(1)
  const [slideIndex, setSlideIndex] = useState(0)

  useEffect(() => {
    if (!product) return
    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose, product])

  if (!product) return null

  const gallery =
    Array.isArray(product.gallery) && product.gallery.length > 0
      ? product.gallery
      : [product.image]

  const currentImage = gallery[slideIndex] || product.image
  const maxStock = Math.max(1, Number(product.stock) || 1)
  const notes = product.notes || {
    top: 'Bergamot, Pir',
    heart: 'Anggrek Hitam, Mawar',
    base: 'Vanila, Nilam',
  }

  function prevSlide() {
    setSlideIndex((idx) => (idx === 0 ? gallery.length - 1 : idx - 1))
  }

  function nextSlide() {
    setSlideIndex((idx) => (idx === gallery.length - 1 ? 0 : idx + 1))
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-stretch justify-center bg-[#181322]/45 backdrop-blur-xs md:items-center md:p-6"
      onClick={onClose}
      role="presentation"
    >
      <section
        aria-labelledby="product-detail-title"
        aria-modal="true"
        className="flex h-full w-full flex-col overflow-y-auto bg-white md:h-auto md:max-h-[90vh] md:max-w-4xl md:rounded-[28px] md:shadow-[0_24px_60px_rgba(24,19,34,0.28)]"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
      >
        {/* Mobile Top Navigation Bar matching right screen */}
        <div className="sticky top-0 z-20 flex items-center justify-between bg-white/95 px-4 py-3 backdrop-blur-sm md:px-7 md:pt-6">
          <button
            aria-label="Kembali ke toko"
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#181322] transition-colors hover:bg-[#f4effa]"
            onClick={onClose}
            type="button"
          >
            <Icon name="arrowLeft" size={22} />
          </button>

          <button
            aria-label={isWishlisted ? 'Hapus dari favorit' : 'Tambah ke favorit'}
            aria-pressed={isWishlisted}
            className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
              isWishlisted
                ? 'bg-[#f4effa] text-[#633e9e]'
                : 'text-[#181322] hover:bg-[#f4effa]'
            }`}
            onClick={() => onToggleWishlist(product.id)}
            type="button"
          >
            <Icon filled={isWishlisted} name="heart" size={21} />
          </button>
        </div>

        {/* Main Responsive Content: 1-col mobile, 2-col tablet/desktop */}
        <div className="grid flex-1 grid-cols-1 gap-5 px-5 pb-6 md:grid-cols-2 md:gap-8 md:px-8 md:pb-8">
          {/* Interactive Image Carousel */}
          <div className="relative flex flex-col">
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
          </div>

          {/* Product Details Column */}
          <div className="flex flex-col justify-between">
            <div>
              {/* Title + Price row */}
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2
                    className="text-xl font-extrabold tracking-tight text-[#181322] uppercase sm:text-2xl"
                    id="product-detail-title"
                  >
                    {product.name}
                  </h2>
                  <p className="mt-0.5 text-xs font-bold tracking-wider text-[#633e9e] uppercase">
                    {product.fragrance_type || 'EAU DE PARFUM'}
                  </p>
                </div>

                <div className="text-right">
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
                {product.description}
              </p>

              {/* NOTES 3-Column Breakdown */}
              <div className="mt-6">
                <h3 className="text-xs font-extrabold tracking-wider text-[#181322] uppercase">
                  KARAKTER AROMA
                </h3>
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

            {/* Quantity & Add to Cart Footer */}
            <div className="mt-6 space-y-4 pt-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold tracking-wider text-[#181322] uppercase">
                  JUMLAH
                </span>

                <div className="flex items-center gap-2">
                  <button
                    aria-label="Kurangi jumlah"
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f3edf9] text-[#181322] transition-colors hover:bg-[#e5d9f4] disabled:opacity-40"
                    disabled={quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    type="button"
                  >
                    <Icon name="minus" size={16} strokeWidth={2} />
                  </button>
                  <span className="flex h-9 min-w-10 items-center justify-center rounded-xl border border-[#ebe4f2] bg-white px-2 text-sm font-bold tabular-nums text-[#181322]">
                    {quantity}
                  </span>
                  <button
                    aria-label="Tambah jumlah"
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f3edf9] text-[#181322] transition-colors hover:bg-[#e5d9f4] disabled:opacity-40"
                    disabled={quantity >= maxStock}
                    onClick={() => setQuantity((q) => Math.min(maxStock, q + 1))}
                    type="button"
                  >
                    <Icon name="plus" size={16} strokeWidth={2} />
                  </button>
                </div>
              </div>

              <button
                className="flex h-[52px] w-full items-center justify-center gap-2.5 rounded-2xl bg-[#6b43a8] px-6 text-sm font-bold tracking-wider text-white uppercase shadow-[0_10px_24px_rgba(107,67,168,0.28)] transition-all hover:bg-[#57348f] active:scale-[0.99] disabled:opacity-50"
                disabled={product.stock < 1}
                onClick={() => onAddToCart(product, quantity)}
                type="button"
              >
                <Icon name="bag" size={18} strokeWidth={1.8} />
                <span>
                  {product.stock > 0 ? 'TAMBAH KE KERANJANG' : 'STOK HABIS'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
