import { useEffect, useState } from 'react'
import Icon from '../admin/AdminIcon'
import ProductImage from './catalog/ProductImage'
import formatPrice from '../admin/formatPrice'
import { PAYMENT_OPTIONS, getPaymentMethodLabel } from '../../utils/OrderContext'

// Fungsi CartNotice menangani satu langkah pada fitur terkait.
function CartNotice({ children, tone = 'error' }) {
  const styles =
    tone === 'success'
      ? 'border-[#c9ddcd] bg-[#f2f8f3] text-[#365b3d]'
      : 'border-[#f1c4cd] bg-[#fdf2f4] text-[#b42c47]'

  return (
    <p className={`rounded-xl border px-3 py-2.5 text-xs leading-5 ${styles}`} role={tone === 'error' ? 'alert' : 'status'}>
      {children}
    </p>
  )
}

export default function CartDrawer({
  cart,
  cartError,
  initialStep = 'cart',
  isAuthenticated,
  isCartLoading,
  onCheckout,
  onClose,
  onClearError,
  onLogin,
  onProceedToCheckout,
  onRemove,
  onUpdateQuantity,
}) {
  const [step, setStep] = useState(initialStep)
  const [shippingAddress, setShippingAddress] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [notes, setNotes] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('qris')
  const [order, setOrder] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [actionError, setActionError] = useState('')
  const [paymentNotice, setPaymentNotice] = useState(false)

  const subtotal = cart.reduce(
    (total, item) => total + Number(item.product.price) * item.quantity,
    0,
  )

  useEffect(() => {
    // Fungsi handleKeyDown menangani satu langkah pada fitur terkait.
function handleKeyDown(event) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  // Fungsi handleSubmitCheckout menangani satu langkah pada fitur terkait.
async function handleSubmitCheckout(event) {
    event.preventDefault()
    setActionError('')
    // Tolak format yang tidak sesuai sebelum mengirim request checkout.
    if (!/^\+?[0-9]{8,15}$/.test(phoneNumber.trim())) {
      setActionError('Nomor telepon wajib berisi 8-15 digit, boleh diawali +, tanpa spasi atau tanda hubung.')
      return
    }
    setIsSubmitting(true)

    try {
      // Kirim kode pembayaran yang dipilih sesuai ENUM backend.
      const createdOrder = await onCheckout({ shippingAddress: shippingAddress.trim(), phoneNumber: phoneNumber.trim(), notes: notes.trim() || null, paymentMethod })
      setOrder(createdOrder)
      setStep('payment')
    } catch (error) {
      setActionError(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  // Fungsi handlePaymentConfirmation menangani satu langkah pada fitur terkait.
function handlePaymentConfirmation() {
    setPaymentNotice(true)
  }

  const title =
    step === 'address'
      ? 'Alamat pengiriman'
      : step === 'payment'
        ? `Pembayaran ${getPaymentMethodLabel(order?.payment_method)}`
        : 'Keranjang Belanja'

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#181322]/45 backdrop-blur-xs sm:items-stretch sm:justify-end"
      onClick={onClose}
      role="presentation"
    >
      <aside
        aria-labelledby="cart-drawer-title"
        aria-modal="true"
        className="cart-sheet-panel flex max-h-[88vh] w-full flex-col rounded-t-3xl bg-white p-5 shadow-[0_-14px_40px_rgba(24,19,34,0.2)] sm:h-full sm:max-h-none sm:max-w-md sm:rounded-none sm:p-7 sm:shadow-[-12px_0_40px_rgba(24,19,34,0.16)]"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-3 h-1.5 w-11 shrink-0 rounded-full bg-[#dfd3ef] sm:hidden"
        />
        <header className="flex items-center justify-between border-b border-[#efeaf5] pb-4">
          <div>
            <h2
              className="text-lg font-extrabold tracking-tight text-[#181322] uppercase"
              id="cart-drawer-title"
            >
              {title}
            </h2>
            <p className="mt-0.5 text-xs text-[#6e677a]">
              {step === 'payment'
                ? order?.order_number
                : `${cart.reduce((sum, item) => sum + item.quantity, 0)} item`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {step === 'address' && (
              <button
                aria-label="Kembali ke keranjang"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f4effa] text-[#181322] transition-colors hover:bg-[#e8ddf6]"
                onClick={() => setStep('cart')}
                type="button"
              >
                <Icon name="arrowLeft" size={18} />
              </button>
            )}
            <button
              aria-label="Tutup keranjang"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f4effa] text-[#181322] transition-colors hover:bg-[#e8ddf6]"
              onClick={onClose}
              type="button"
            >
              <Icon name="close" size={18} />
            </button>
          </div>
        </header>

        {(cartError || actionError) && (
          <div className="mt-4">
            <CartNotice>{actionError || cartError}</CartNotice>
            {cartError && (
              <button
                className="mt-1 text-xs font-semibold text-[#633e9e] underline"
                onClick={onClearError}
                type="button"
              >
                Tutup pesan
              </button>
            )}
          </div>
        )}

        {step === 'payment' && order ? (
          <div className="flex-1 space-y-5 overflow-y-auto py-5">
            {order.payment_method === 'qris' && (
              <div className="rounded-2xl border border-dashed border-[#d6c4ee] bg-[#faf7fd] px-5 py-8 text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-white text-[#633e9e]">
                  <Icon name="qrCode" size={28} />
                </span>
                <h3 className="mt-3 text-base font-bold text-[#181322]">
                  QRIS toko
                </h3>
                <p className="mt-1 text-sm text-[#6e677a]">
                  Gambar QRIS belum ditambahkan
                </p>
                <p className="mt-2 text-xs leading-5 text-[#8c839b]">
                  Pemilik toko perlu memasang gambar QRIS resmi sebelum pembayaran digunakan.
                </p>
              </div>
            )}

            <dl className="space-y-3 rounded-xl border border-[#efeaf5] p-4 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-[#6e677a]">Nomor telepon</dt>
                <dd className="m-0 text-right font-semibold text-[#181322]">{order.phone_number || '-'}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#6e677a]">Metode pembayaran</dt>
                <dd className="m-0 text-right font-semibold text-[#181322]">{getPaymentMethodLabel(order.payment_method)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#6e677a]">Nomor pesanan</dt>
                <dd className="m-0 text-right font-semibold text-[#181322]">
                  {order.order_number}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#6e677a]">Total pembayaran</dt>
                <dd className="m-0 text-right font-bold text-[#181322]">
                  {formatPrice(order.total_price)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#6e677a]">Status</dt>
                <dd className="m-0 text-right font-semibold text-[#9a6700]">
                  Menunggu verifikasi
                </dd>
              </div>
            </dl>

            <p className="text-xs leading-5 text-[#6e677a]">
              {order.payment_method === 'qris'
                ? 'Setelah QRIS toko tersedia, pindai kode dan bayar sesuai nominal. '
                : 'Pembayaran menggunakan Transfer Bank. '}
              Admin akan memeriksa pembayaran dan memperbarui status pesanan di dashboard.
            </p>

            {paymentNotice ? (
              <CartNotice tone="success">
                Terima kasih. Pesanan tetap berstatus menunggu sampai admin memeriksa pembayaran. Tombol ini tidak mengubah status di server.
              </CartNotice>
            ) : (
              <button
                className="flex h-12 w-full items-center justify-center rounded-2xl border border-[#eae2f3] bg-white px-5 text-sm font-semibold text-[#633e9e] transition-colors hover:bg-[#faf7fd]"
                onClick={handlePaymentConfirmation}
                type="button"
              >
                Saya sudah bayar
              </button>
            )}

            <button
              className="flex h-12 w-full items-center justify-center rounded-2xl bg-[#181322] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#2a213b]"
              onClick={onClose}
              type="button"
            >
              Selesai
            </button>
          </div>
        ) : step === 'address' ? (
          <form
            className="flex flex-1 flex-col gap-5 overflow-y-auto py-5"
            onSubmit={handleSubmitCheckout}
          >
            <label className="text-sm font-medium text-[#181322]">
              Nomor Telepon
              <input
                autoFocus
                autoComplete="tel"
                className="mt-2 h-11 w-full rounded-xl border border-[#eae2f3] bg-white px-3 text-sm outline-none focus:border-[#633e9e]"
                inputMode="tel"
                maxLength={16}
                minLength={8}
                name="phone_number"
                onChange={(event) => setPhoneNumber(event.target.value)}
                pattern="[+]?[0-9]{8,15}"
                required
                type="tel"
                value={phoneNumber}
              />
            </label>

            <label className="text-sm font-medium text-[#181322]">
              Alamat lengkap
              <textarea
                className="mt-2 min-h-32 w-full rounded-xl border border-[#eae2f3] bg-white px-3 py-3 text-sm text-[#181322] outline-none transition-colors placeholder:text-[#968fa3] focus:border-[#633e9e]"
                onChange={(event) => setShippingAddress(event.target.value)}
                placeholder="Nama penerima, jalan, kelurahan, kecamatan, kota, kode pos"
                required
                value={shippingAddress}
              />
            </label>

            {/* Catatan disimpan pada kolom notes, terpisah dari alamat pengiriman. */}
            <label className="text-sm font-medium text-[#181322]">
              Catatan Pesanan (Opsional)
              <textarea
                className="mt-2 min-h-24 w-full rounded-xl border border-[#eae2f3] bg-white px-3 py-3 text-sm outline-none focus:border-[#633e9e]"
                name="notes"
                onChange={(event) => setNotes(event.target.value)}
                value={notes}
              />
            </label>

            <fieldset className="rounded-xl border border-[#efeaf5] bg-[#fcfbfe] p-4">
              <legend className="text-sm font-semibold text-[#181322]">Metode pembayaran</legend>
              {PAYMENT_OPTIONS.map((option) => (
                <label className="mt-2 flex items-center gap-2 text-sm text-[#181322]" key={option.id}>
                  <input
                    checked={paymentMethod === option.id}
                    className="accent-[#633e9e]"
                    name="drawerPaymentMethod"
                    onChange={() => setPaymentMethod(option.id)}
                    required
                    type="radio"
                    value={option.id}
                  />
                  {option.label}
                </label>
              ))}
              <p className="mt-1 text-xs leading-5 text-[#6e677a]">
                Pesanan dibuat dengan status menunggu sampai pembayaran diperiksa admin.
              </p>
            </fieldset>

            <div className="mt-auto border-t border-[#efeaf5] pt-4">
              <div className="mb-4 flex items-center justify-between text-sm">
                <span className="font-semibold text-[#6e677a]">Total</span>
                <strong className="text-lg font-extrabold text-[#181322]">
                  {formatPrice(subtotal)}
                </strong>
              </div>
              <button
                className="flex h-12 w-full items-center justify-center rounded-2xl bg-[#6b43a8] px-6 text-sm font-bold text-white transition-colors hover:bg-[#57348f] disabled:cursor-not-allowed disabled:opacity-60"
                disabled={isSubmitting}
                type="submit"
              >
                {isSubmitting ? 'Membuat pesanan…' : 'Buat pesanan'}
              </button>
            </div>
          </form>
        ) : isCartLoading ? (
          <div className="flex flex-1 items-center justify-center text-sm text-[#6e677a]">
            Memuat keranjang…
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
              Temukan aroma yang Anda sukai dari katalog.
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
              {cart.map(({ cartItemId, product, quantity }) => (
                <article
                  className="grid grid-cols-[76px_1fr_auto] items-center gap-3.5 py-4"
                  key={cartItemId}
                >
                  <div className="h-[76px] w-[76px] overflow-hidden rounded-2xl bg-[#f4effa]">
                    <ProductImage product={product} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold text-[#181322]">
                      {product.name}
                    </h3>
                    <p className="mt-0.5 text-[11px] font-medium text-[#6e677a]">
                      {product.volume_ml
                        ? `${product.volume_ml} ml`
                        : product.fragrance_type}
                    </p>
                    <strong className="mt-1 block text-sm font-extrabold text-[#633e9e]">
                      {formatPrice(product.price)}
                    </strong>

                    <div className="mt-2 inline-flex items-center gap-1.5">
                      <button
                        aria-label={`Kurangi jumlah ${product.name}`}
                        className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#f3edf9] text-[#181322] hover:bg-[#e5d9f4] disabled:opacity-40"
                        disabled={quantity <= 1}
                        onClick={() =>
                          onUpdateQuantity(cartItemId, quantity - 1)
                        }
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
                        onClick={() =>
                          onUpdateQuantity(cartItemId, quantity + 1)
                        }
                        type="button"
                      >
                        <Icon name="plus" size={13} strokeWidth={2} />
                      </button>
                    </div>
                  </div>

                  <button
                    aria-label={`Hapus ${product.name}`}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-[#8c839b] transition-colors hover:bg-[#fdf2f4] hover:text-[#c93b55]"
                    onClick={() => onRemove(cartItemId)}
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
              {isAuthenticated ? (
                <button
                  className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#6b43a8] px-6 text-xs font-bold tracking-wider text-white uppercase transition-colors hover:bg-[#57348f]"
                  onClick={() => {
                    if (onProceedToCheckout) {
                      onProceedToCheckout()
                    } else {
                      setStep('address')
                    }
                  }}
                  type="button"
                >
                  <Icon name="bag" size={17} />
                  <span>Checkout Sekarang</span>
                </button>
              ) : (
                <>
                  <p className="mt-2 text-xs leading-5 text-[#6e677a]">
                    Masuk agar keranjang dan pesanan tersimpan pada akun Anda.
                    Isi keranjang tamu tidak dicampurkan otomatis ke akun.
                  </p>
                  <button
                    className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#6b43a8] px-6 text-xs font-bold tracking-wider text-white uppercase transition-colors hover:bg-[#57348f]"
                    onClick={onLogin}
                    type="button"
                  >
                    Masuk untuk checkout
                  </button>
                </>
              )}
            </div>
          </>
        )}
      </aside>
    </div>
  )
}
