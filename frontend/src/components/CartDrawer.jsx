import Icon from './Icon'
import ProductImage from './ProductImage'
import formatPrice from '../utils/formatPrice'

export default function CartDrawer({
  cart,
  onClose,
  onRemove,
  onUpdateQuantity,
}) {
  const subtotal = cart.reduce(
    (total, item) => total + Number(item.product.price) * item.quantity,
    0,
  )

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1f1b16]/45"
      onClick={onClose}
      role="presentation"
    >
      <aside
        aria-labelledby="cart-drawer-title"
        aria-modal="true"
        className="flex h-full w-full max-w-[480px] flex-col border-l border-[#d9d2c7] bg-[#fdfbf7] p-6 shadow-[0_8px_24px_rgba(31,27,22,0.08)] sm:p-8"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
      >
        <header className="flex items-center justify-between border-b border-[#d9d2c7] pb-6">
          <div>
            <h2
              className="mb-0 font-serif text-3xl font-normal text-[#1f1b16]"
              id="cart-drawer-title"
            >
              Keranjang
            </h2>
          </div>
          <button
            aria-label="Tutup keranjang"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#d9d2c7] bg-[#fdfbf7] text-[#5e554a] hover:bg-[#efe9df]"
            onClick={onClose}
            type="button"
          >
            <Icon name="close" />
          </button>
        </header>

        {cart.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <Icon className="text-[#5e554a]" name="bag" size={18} />
            <h3 className="mb-0 mt-4 text-lg font-medium text-[#1f1b16]">
              Keranjangmu masih kosong
            </h3>
            <p className="mb-0 mt-3 max-w-[280px] text-sm leading-6 text-[#5e554a]">
              Temukan aroma yang cocok untuk menemani harimu.
            </p>
            <button
              className="mt-6 inline-flex min-h-12 items-center gap-3 rounded-lg bg-[#8b4926] px-5 text-sm font-medium text-white transition-colors hover:bg-[#713a20]"
              onClick={onClose}
              type="button"
            >
              Lanjut belanja <Icon name="arrow" size={15} />
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 divide-y divide-[#d9d2c7] overflow-y-auto">
              {cart.map(({ product, quantity }) => (
                <article
                  className="grid grid-cols-[80px_1fr_auto] gap-4 py-6"
                  key={product.id}
                >
                  <ProductImage
                    className="h-20 w-20 aspect-square rounded-lg"
                    product={product}
                  />
                  <div className="min-w-0">
                    <span className="block overflow-hidden text-ellipsis whitespace-nowrap text-sm text-[#5e554a]">
                      {product.brand}
                    </span>
                    <h3 className="mb-0 mt-1 overflow-hidden text-ellipsis whitespace-nowrap text-base font-medium text-[#1f1b16]">
                      {product.name}
                    </h3>
                    <strong className="mt-2 block text-sm font-medium text-[#1f1b16]">
                      {formatPrice(product.price)}
                    </strong>
                    <div className="mt-3 inline-flex h-9 items-center gap-3 rounded-lg border border-[#d9d2c7] px-2">
                      <button
                        aria-label={`Kurangi ${product.name}`}
                        className="flex h-6 w-6 items-center justify-center text-base text-[#5e554a] disabled:opacity-40"
                        disabled={quantity <= 1}
                        onClick={() => onUpdateQuantity(product.id, quantity - 1)}
                        type="button"
                      >
                        −
                      </button>
                      <span className="min-w-4 text-center text-sm tabular-nums text-[#1f1b16]">{quantity}</span>
                      <button
                        aria-label={`Tambah ${product.name}`}
                        className="flex h-6 w-6 items-center justify-center text-base text-[#5e554a] disabled:opacity-40"
                        disabled={quantity >= product.stock}
                        onClick={() => onUpdateQuantity(product.id, quantity + 1)}
                        type="button"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <button
                    className="self-start text-sm text-[#713a20] underline-offset-2 hover:underline"
                    onClick={() => onRemove(product.id)}
                    type="button"
                  >
                    Hapus
                  </button>
                </article>
              ))}
            </div>
            <div className="border-t border-[#d9d2c7] pt-6">
              <div className="flex items-center justify-between text-sm text-[#5e554a]">
                <span>Subtotal</span>
                <strong className="text-base font-medium text-[#1f1b16]">
                  {formatPrice(subtotal)}
                </strong>
              </div>
              <p className="mb-0 mt-3 text-sm text-[#5e554a]">
                Biaya pengiriman dihitung saat checkout.
              </p>
              <button
                className="mt-6 min-h-12 w-full cursor-not-allowed rounded-lg bg-[#8b4926] px-5 text-sm font-medium text-white opacity-55"
                disabled
                type="button"
              >
                Checkout segera hadir
              </button>
              <small className="mt-3 block text-center text-sm text-[#5e554a]">
                Checkout akan tersedia setelah autentikasi dihubungkan.
              </small>
            </div>
          </>
        )}
      </aside>
    </div>
  )
}
