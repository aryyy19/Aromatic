import { useState } from 'react'
import Icon from './Icon'
import ProductImage from './ProductImage'
import formatPrice from '../utils/formatPrice'

export default function CartDrawer({
  cart,
  onClearCart,
  onClose,
  onRemove,
  onUpdateQuantity,
}) {
  const [checkedOut, setCheckedOut] = useState(false)

  const subtotal = cart.reduce(
    (total, item) => total + Number(item.product.price) * item.quantity,
    0,
  )

  function handleCheckout() {
    setCheckedOut(true)
    onClearCart()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#181322]/45 backdrop-blur-xs"
      onClick={onClose}
      role="presentation"
    >
      <aside
        aria-labelledby="cart-drawer-title"
        aria-modal="true"
        className="flex h-full w-full max-w-md flex-col bg-white p-5 shadow-[-12px_0_40px_rgba(24,19,34,0.16)] sm:p-7"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
      >
        <header className="flex items-center justify-between border-b border-[#efeaf5] pb-4">
          <div>
            <h2
              className="text-lg font-extrabold tracking-tight text-[#181322] uppercase"
              id="cart-drawer-title"
            >
              Keranjang Belanja
            </h2>
            <p className="mt-0.5 text-xs text-[#6e677a]">
              {cart.reduce((sum, item) => sum + item.quantity, 0)} item dipilih
            </p>
          </div>
          <button
            aria-label="Tutup keranjang"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f4effa] text-[#181322] transition-colors hover:bg-[#e8ddf6]"
            onClick={onClose}
            type="button"
          >
            <Icon name="close" size={18} />
          </button>
        </header>

        {checkedOut ? (
          <div className="flex flex-1 flex-col items-center justify-center px-4 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#f3edf9] text-[#633e9e]">
              <Icon name="sparkles" size={28} />
            </span>
            <h3 className="mt-4 text-lg font-bold text-[#181322]">
              Pesanan Dikonfirmasi
            </h3>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#6e677a]">
              Terima kasih telah berbelanja di Perfume Store. Parfum pilihan Anda sedang disiapkan.
            </p>
            <button
              className="mt-6 rounded-2xl bg-[#6b43a8] px-6 py-3 text-xs font-bold tracking-wider text-white uppercase transition-colors hover:bg-[#57348f]"
              onClick={() => {
                setCheckedOut(false)
                onClose()
              }}
              type="button"
            >
              Lanjut Belanja
            </button>
          </div>
        ) : cart.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-4 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#f3edf9] text-[#633e9e]">
              <Icon name="bag" size={26} />
            </span>
            <h3 className="mt-4 text-base font-bold text-[#181322]">
              Keranjang Anda kosong
            </h3>
            <p className="mt-1.5 max-w-xs text-sm text-[#6e677a]">
              Temukan aroma khas Anda dari koleksi terbaru dan terlaris kami.
            </p>
            <button
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#181322] px-6 py-3 text-xs font-bold tracking-wider text-white uppercase transition-colors hover:bg-[#2a213b]"
              onClick={onClose}
              type="button"
            >
              <span>Jelajahi Aroma</span>
              <Icon name="arrowRight" size={15} />
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 divide-y divide-[#f2ecf9] overflow-y-auto py-2">
              {cart.map(({ product, quantity }) => (
                <article
                  className="grid grid-cols-[76px_1fr_auto] items-center gap-3.5 py-4"
                  key={product.id}
                >
                  <div className="h-[76px] w-[76px] overflow-hidden rounded-2xl bg-[#f4effa]">
                    <ProductImage product={product} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold text-[#181322]">
                      {product.name}
                    </h3>
                    <p className="mt-0.5 text-[11px] font-medium text-[#6e677a]">
                      {product.volume_ml ? `${product.volume_ml} ml` : product.fragrance_type}
                    </p>
                    <strong className="mt-1 block text-sm font-extrabold text-[#633e9e]">
                      {formatPrice(product.price)}
                    </strong>

                    <div className="mt-2 inline-flex items-center gap-1.5">
                      <button
                        aria-label={`Kurangi jumlah ${product.name}`}
                        className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#f3edf9] text-[#181322] hover:bg-[#e5d9f4] disabled:opacity-40"
                        disabled={quantity <= 1}
                        onClick={() => onUpdateQuantity(product.id, quantity - 1)}
                        type="button"
                      >
                        <Icon name="minus" size={13} strokeWidth={2} />
                      </button>
                      <span className="min-w-6 text-center text-xs font-bold tabular-nums text-[#181322]">
                        {quantity}
                      </span>
                      <button
                        aria-label={`Tambah jumlah ${product.name}`}
                        className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#f3edf9] text-[#181322] hover:bg-[#e5d9f4] disabled:opacity-40"
                        disabled={quantity >= (product.stock || 99)}
                        onClick={() => onUpdateQuantity(product.id, quantity + 1)}
                        type="button"
                      >
                        <Icon name="plus" size={13} strokeWidth={2} />
                      </button>
                    </div>
                  </div>

                  <button
                    aria-label={`Hapus ${product.name}`}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-[#8c839b] transition-colors hover:bg-[#fdf2f4] hover:text-[#c93b55]"
                    onClick={() => onRemove(product.id)}
                    type="button"
                  >
                    <Icon name="trash" size={16} />
                  </button>
                </article>
              ))}
            </div>

            <div className="border-t border-[#efeaf5] pt-4">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-[#6e677a]">Subtotal</span>
                <strong className="text-lg font-extrabold text-[#181322]">
                  {formatPrice(subtotal)}
                </strong>
              </div>
              <p className="mt-1 text-xs text-[#8c839b]">
                Sudah termasuk kemasan kado gratis.
              </p>

              <button
                className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#6b43a8] px-6 text-xs font-bold tracking-wider text-white uppercase shadow-[0_10px_24px_rgba(107,67,168,0.28)] transition-colors hover:bg-[#57348f]"
                onClick={handleCheckout}
                type="button"
              >
                <Icon name="bag" size={17} />
                <span>Checkout Sekarang</span>
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  )
}
