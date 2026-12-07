import { useContext } from 'react'
import { StoreContext } from '../../utils/CartState'
import { useLocation, useNavigate, useOutletContext } from 'react-router-dom'
import { useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { useQuery } from '@tanstack/react-query'
import Icon from '../../components/shared/Icon'
import formatPrice from '../../utils/formatPrice'
import ProductImage from '../../components/shared/ProductImage'
import useDocumentSeo from '../../utils/useDocumentSeo'
import { useProducts } from '../../utils/ProductContext'
import { PAYMENT_OPTIONS, getPaymentMethodLabel } from '../../utils/OrderContext'

const TEXTAREA_CLASS = 'mt-2 min-h-28 w-full rounded-xl border border-[#e3d9ef] bg-white px-3.5 py-3 text-sm text-[#181322] outline-none focus:border-[#633e9e]'

// Form mengisi alamat, nomor telepon, catatan, dan metode pembayaran pada data pesanan.
// Pilih sumber item checkout dari parameter URL dan sesi belanja aktif.
export default function CheckoutPage() {
  const { search } = useLocation()
  const params = new URLSearchParams(search)
  const selected = params.has('cart_ids') ? params.get('cart_ids').split(',').filter(Boolean) : null
  const direct = params.get('mode') === 'direct'
  const navigate = useNavigate()
  const { cart, checkout, isCartLoading } = useContext(StoreContext)
  const { directCheckoutItem, updateDirectQuantity, clearDirectItem, onProductOpen, onOpenAdmin } = useOutletContext()
  return <CheckoutForm key={search} cart={selected ? cart.filter(item => selected.includes(String(item.cartItemId))) : cart}
    cartSelectionIds={selected} checkoutMode={direct ? 'direct' : 'cart'} directItem={directCheckoutItem}
    isAuthenticated isCartLoading={isCartLoading} onCheckout={checkout} onClearDirectItem={clearDirectItem}
    onBack={() => direct && directCheckoutItem?.product ? onProductOpen(directCheckoutItem.product) : navigate('/cart')}
    onGoToDashboard={() => navigate('/profile')} onLogin={() => navigate('/login')}
    onOpenAdmin={onOpenAdmin} onUpdateDirectQuantity={updateDirectQuantity} />
}

function CheckoutForm({
  cart = [], cartSelectionIds = null, checkoutMode, directItem, isAdmin = false, isAuthenticated,
  isCartLoading = false, onBack, onCheckout, onClearDirectItem,
  onGoToDashboard, onLogin, onOpenAdmin, onUpdateDirectQuantity,
}) {
  const productApi = useProducts()
  const submittingRef = useRef(false)
  const [shippingAddress, setShippingAddress] = useState('')
  const [recipientName, setRecipientName] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [notes, setNotes] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('qris')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [createdOrder, setCreatedOrder] = useState(null)
  const isDirectMode = checkoutMode === 'direct'
  const productId = directItem?.product?.id

  // Beli langsung memakai harga dan stok terbaru dari API, bukan salinan browser.
  const productQuery = useQuery({
    queryKey: ['product', productId],
    queryFn: ({ signal }) => productApi.getProductByIdentifier(productId, signal),
    enabled: Boolean(isDirectMode && productId && !createdOrder && !isAdmin),
    staleTime: 0,
  })
  const checkoutItems = isDirectMode
    ? productQuery.data && productId
      ? [{ id: productId, product: productQuery.data, quantity: Number(directItem.quantity) }]
      : []
    : cart.map(({ cartItemId, product, quantity }) => ({ id: cartItemId, product, quantity: Number(quantity) }))

  // Harga setiap baris adalah harga satuan dikali jumlah; total akhir dihitung backend.
  const subtotal = checkoutItems.reduce((total, item) => total + Number(item.product.price) * item.quantity, 0)
  const itemCount = checkoutItems.reduce((total, item) => total + item.quantity, 0)
  const invalidItem = checkoutItems.some(({ product, quantity }) =>
    !Number.isInteger(quantity) || quantity < 1 || quantity > Number(product.stock) || product.is_active === false,
  )
  const isLoading = isDirectMode ? Boolean(productId && productQuery.isPending) : isCartLoading

  useDocumentSeo({
    title: createdOrder ? 'Pesanan Berhasil | Aromatic' : 'Checkout | Aromatic',
    description: 'Isi alamat pengiriman, catatan pesanan, dan pilih metode pembayaran.',
  })

  // Kirim field pesanan yang didukung API; jumlah dan harga keranjang dibaca backend.
  async function handleSubmit(event) {
    event.preventDefault()
    if (isAdmin || submittingRef.current || isLoading || !checkoutItems.length || invalidItem) return
    if (!isAuthenticated) {
      onLogin()
      return
    }
    if (!recipientName.trim()) {
      toast.error('Nama penerima wajib diisi.', { id: 'checkout-feedback' })
      event.currentTarget.elements.namedItem('recipient_name')?.focus()
      return
    }
    if (recipientName.trim().length > 150) {
      toast.error('Nama penerima maksimal 150 karakter.', { id: 'checkout-feedback' })
      return
    }
    if (!shippingAddress.trim()) {
      toast.error('Alamat pengiriman wajib diisi.', { id: 'checkout-feedback' })
      event.currentTarget.elements.namedItem('shipping_address')?.focus()
      return
    }
    // Samakan format nomor telepon dengan validasi backend tanpa mengubah awalan nomor.
    if (!/^\+?[0-9]{8,15}$/.test(phoneNumber.trim())) {
      toast.error('Nomor telepon wajib berisi 8-15 digit, boleh diawali +, tanpa spasi atau tanda hubung.', { id: 'checkout-feedback' })
      event.currentTarget.elements.namedItem('phone_number')?.focus()
      return
    }
    submittingRef.current = true
    setIsSubmitting(true)
    try {
      const order = await onCheckout({
        paymentMethod,
        recipientName: recipientName.trim(),
        shippingAddress: shippingAddress.trim(),
        phoneNumber: phoneNumber.trim(),
        notes: notes.trim() || null,
        ...(!isDirectMode && cartSelectionIds ? { cartItemIds: cartSelectionIds.map(Number) } : {}),
        ...(isDirectMode ? { items: checkoutItems.map(({ product, quantity }) => ({ product_id: product.id, quantity })) } : {}),
      })
      setCreatedOrder(order)
      toast.success('Pesanan berhasil dibuat.', { id: 'checkout-feedback' })
      if (isDirectMode) onClearDirectItem()
    } catch (error) {
      toast.error(error.message || 'Gagal memproses checkout.', { id: 'checkout-feedback' })
    } finally {
      submittingRef.current = false
      setIsSubmitting(false)
    }
  }

  if (isAdmin) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-dashed border-[#dfd3ef] bg-[#fcfbfe] px-6 py-12 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#181322] text-white">
          <Icon name="shield" size={22} />
        </span>
        <h1 className="mt-4 text-lg font-extrabold text-[#181322]">
          Mode Administrator
        </h1>
        <p className="mt-1.5 text-xs leading-relaxed text-[#6e677a] sm:text-sm">
          Akun admin tidak dapat melakukan pembelian atau checkout barang. Gunakan Panel Admin untuk mengelola produk dan pesanan pelanggan.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {onOpenAdmin && (
            <button
              className="rounded-full bg-[#181322] px-6 py-2.5 text-xs font-bold tracking-wider text-white uppercase transition-colors hover:bg-[#2a213b]"
              onClick={onOpenAdmin}
              type="button"
            >
              Buka Panel Admin
            </button>
          )}
          <button
            className="rounded-full border border-[#e3d7f3] bg-white px-5 py-2.5 text-xs font-bold tracking-wider text-[#181322] uppercase transition-colors hover:bg-[#f4effa]"
            onClick={onBack}
            type="button"
          >
            Kembali ke Etalase
          </button>
        </div>
      </div>
    )
  }

  if (createdOrder) {
    return (
      <div className="mx-auto max-w-2xl space-y-6 py-2">
        <div className="rounded-3xl border border-[#e5daf3] bg-gradient-to-br from-[#faf8fd] to-[#f3edf9] p-6 text-center sm:p-8">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#633e9e] text-white shadow-sm">
            <Icon name="check" size={26} strokeWidth={2.4} />
          </span>
          <h1 className="mt-4 text-xl font-extrabold text-[#181322] uppercase sm:text-2xl">
            Pesanan Berhasil Dibuat
          </h1>
          <p className="mt-1.5 text-xs text-[#6e677a] sm:text-sm">
            Nomor Pesanan:{' '}
            <strong className="text-[#181322]">{createdOrder.order_number}</strong>
          </p>
        </div>

        {createdOrder.payment_method === 'qris' && (
          <div className="rounded-2xl border border-dashed border-[#d6c4ee] bg-[#faf7fd] px-5 py-7 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-white text-[#633e9e]">
              <Icon name="qrCode" size={28} />
            </span>
            <h2 className="mt-3 text-base font-bold text-[#181322]">
              Pembayaran QRIS
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#6e677a] sm:text-sm">
              Silakan selesaikan pembayaran sesuai nominal total. Admin akan memverifikasi pembayaran Anda di dashboard.
            </p>
          </div>
        )}

        <dl className="space-y-3 rounded-2xl border border-[#efeaf5] bg-white p-5 text-xs sm:text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-[#6e677a]">Status Pesanan</dt>
            <dd className="rounded-full bg-[#fff7e6] px-3 py-0.5 text-xs font-bold text-[#9a6700] uppercase">
              {createdOrder.status === 'pending' ? 'Menunggu' : createdOrder.status}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-[#6e677a]">Metode Pembayaran</dt>
            <dd className="font-bold text-[#181322]">{getPaymentMethodLabel(createdOrder.payment_method)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-[#6e677a]">Nama Penerima</dt>
            <dd className="max-w-sm break-words text-right font-medium text-[#181322]">{createdOrder.recipient_name || '-'}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-[#6e677a]">Alamat Pengiriman</dt>
            <dd className="max-w-sm text-right font-medium text-[#181322]">
              {createdOrder.shipping_address}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-[#6e677a]">Nomor Telepon</dt>
            <dd className="text-right font-medium text-[#181322]">{createdOrder.phone_number || '-'}</dd>
          </div>
          {createdOrder.notes && (
            <div className="flex justify-between gap-4">
              <dt className="text-[#6e677a]">Catatan Pesanan</dt>
              <dd className="max-w-sm whitespace-pre-wrap break-words text-right text-[#181322]">{createdOrder.notes}</dd>
            </div>
          )}
          <div className="flex justify-between gap-4 border-t border-[#f2ecf9] pt-3">
            <dt className="font-bold text-[#181322]">Total Pembayaran</dt>
            <dd className="text-base font-extrabold text-[#633e9e]">
              {formatPrice(createdOrder.total_price)}
            </dd>
          </div>
        </dl>

        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            className="flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-[#6b43a8] px-6 text-xs font-bold tracking-wider text-white uppercase shadow-sm transition-colors hover:bg-[#57348f]"
            onClick={onGoToDashboard}
            type="button"
          >
            <Icon name="package" size={17} />
            <span>Lihat Pesanan Saya</span>
          </button>
          <button
            className="flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl border border-[#e3d7f3] bg-white px-6 text-xs font-bold tracking-wider text-[#181322] uppercase transition-colors hover:bg-[#f4effa]"
            onClick={onBack}
            type="button"
          >
            <span>Lanjut Belanja</span>
          </button>
        </div>
      </div>
    )
  }

  // Tunggu data API agar keranjang yang masih dimuat tidak dianggap kosong.
  if (isLoading) {
    return <p className="py-12 text-center text-sm text-[#6e677a]" role="status">Memuat ringkasan pesanan...</p>
  }
  if (isDirectMode && productId && productQuery.isError && !createdOrder) {
    return (
      <div className="space-y-4 py-8 text-center">
        <p className="text-sm text-[#b42c47]" role="alert">{productQuery.error.message}</p>
        <button className="rounded-xl bg-[#633e9e] px-5 py-2 text-sm font-bold text-white" onClick={() => productQuery.refetch()} type="button">Coba Lagi</button>
        <button className="ml-3 text-sm font-bold text-[#633e9e]" onClick={onBack} type="button">Kembali</button>
      </div>
    )
  }

  if (checkoutItems.length === 0) {
    return (
      <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-[#dfd3ef] bg-[#fcfbfe] px-6 py-12 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#f3edf9] text-[#633e9e]">
          <Icon name="bag" size={24} />
        </span>
        <h1 className="mt-4 text-lg font-extrabold text-[#181322]">
          Belum ada produk untuk di-checkout
        </h1>
        <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#6e677a] sm:text-sm">
          Pilih parfum dari katalog terlebih dahulu dengan klik Beli atau tambahkan ke Keranjang.
        </p>
        <button
          className="mt-6 rounded-full bg-[#6b43a8] px-6 py-2.5 text-xs font-bold tracking-wider text-white uppercase transition-colors hover:bg-[#57348f]"
          onClick={onBack}
          type="button"
        >
          Jelajahi Parfum
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6 pb-8">
      <div className="flex items-center gap-3 border-b border-[#f2ecf9] pb-4">
        <button aria-label="Kembali" className="flex h-10 items-center gap-2 rounded-full bg-[#f4effa] px-4 text-xs font-bold text-[#181322] hover:bg-[#e8ddf6]" onClick={onBack} type="button">
          <Icon name="arrowLeft" size={18} /> Kembali
        </button>
        <div>
          <h1 className="text-xl font-extrabold text-[#181322] sm:text-2xl">CHECKOUT</h1>
          <p className="text-xs text-[#6e677a]">{isDirectMode ? 'Pembelian langsung' : 'Checkout dari keranjang'}</p>
        </div>
      </div>

      {!isAuthenticated && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#dfd2ef] bg-[#f7f2fc] p-4">
          <p className="text-sm text-[#181322]">Masuk ke akun untuk menyelesaikan pesanan.</p>
          <button className="rounded-full bg-[#633e9e] px-5 py-2 text-sm font-bold text-white" onClick={onLogin} type="button">Masuk / Daftar</button>
        </div>
      )}
      {invalidItem && <p className="rounded-xl border border-[#f1c4cd] bg-[#fdf2f4] p-4 text-sm text-[#b42c47]" role="alert">Jumlah produk melebihi stok atau produk sudah tidak tersedia. Sesuaikan jumlah pembelian{!isDirectMode && ' di keranjang'}.</p>}

      <form noValidate className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1.35fr_0.95fr] lg:gap-8" onSubmit={handleSubmit}>
        {/* Input pesanan mengikuti field alamat, nomor telepon, catatan, dan metode pembayaran. */}
        <fieldset className="min-w-0 space-y-5 rounded-2xl border border-[#efeaf5] bg-white p-5" disabled={isSubmitting}>
          <legend className="text-sm font-extrabold text-[#181322]">Informasi Pesanan</legend>
          <label className="block text-sm font-semibold text-[#3d344c]">
            Nama Penerima
            <input
              autoComplete="shipping name"
              className="mt-2 h-11 w-full rounded-xl border border-[#e3d9ef] bg-white px-3.5 text-sm text-[#181322] outline-none focus:border-[#633e9e]"
              maxLength={150}
              name="recipient_name"
              onChange={(event) => setRecipientName(event.target.value)}
              placeholder="Nama lengkap penerima paket"
              required
              type="text"
              value={recipientName}
            />
          </label>
          <label className="block text-sm font-semibold text-[#3d344c]">
            Nomor Telepon
            <input
              autoComplete="tel"
              className="mt-2 h-11 w-full rounded-xl border border-[#e3d9ef] bg-white px-3.5 text-sm text-[#181322] outline-none focus:border-[#633e9e]"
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
          <label className="block text-sm font-semibold text-[#3d344c]">
            Alamat Pengiriman
            <textarea
              className={TEXTAREA_CLASS}
              name="shipping_address"
              onChange={(event) => setShippingAddress(event.target.value)}
              placeholder="Tulis alamat lengkap tujuan pengiriman"
              required
              value={shippingAddress}
            />
          </label>
          <label className="block text-sm font-semibold text-[#3d344c]">
            Catatan Pesanan (Opsional)
            <textarea
              className={TEXTAREA_CLASS}
              name="notes"
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Tambahkan catatan untuk pesanan ini"
              value={notes}
            />
          </label>
          <fieldset className="space-y-2">
            <legend className="mb-3 text-sm font-bold text-[#181322]">Metode Pembayaran</legend>
            {PAYMENT_OPTIONS.map((option) => (
              <label className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm ${paymentMethod === option.id ? 'border-[#633e9e] bg-[#faf7fd]' : 'border-[#efeaf5]'}`} key={option.id}>
                <input checked={paymentMethod === option.id} className="mt-1 accent-[#633e9e]" name="payment_method" onChange={() => setPaymentMethod(option.id)} required type="radio" value={option.id} />
                <span>
                  <strong className="block text-[#181322]">{option.label}</strong>
                  <span className="text-xs text-[#6e677a]">{option.description}</span>
                </span>
              </label>
            ))}
          </fieldset>
        </fieldset>

        {/* Ringkasan hanya menjumlahkan harga produk dan jumlah pembeliannya. */}
        <aside className="min-w-0 rounded-2xl border border-[#efeaf5] bg-[#fcfbfe] p-5">
          <h2 className="border-b border-[#efeaf5] pb-3 text-sm font-extrabold text-[#181322]">Ringkasan Pesanan</h2>
          <div className="divide-y divide-[#efeaf5]">
            {checkoutItems.map(({ id, product, quantity }) => (
              <div className="py-4" key={id}>
                <div className="flex items-start gap-3">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-[#efeaf5] bg-white"><ProductImage product={product} /></div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold text-[#181322]">{product.name}</h3>
                    <p className="mt-1 text-xs text-[#6e677a]">{formatPrice(product.price)} × {quantity}</p>
                    {isDirectMode && (
                      <div className="mt-2 inline-flex items-center gap-2">
                        <button aria-label="Kurangi jumlah" className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#f3edf9] disabled:opacity-40" disabled={isSubmitting || quantity <= 1} onClick={() => onUpdateDirectQuantity(Math.max(1, quantity - 1))} type="button"><Icon name="minus" size={13} /></button>
                        <output aria-label="Jumlah produk" className="min-w-5 text-center text-xs font-bold">{quantity}</output>
                        <button aria-label="Tambah jumlah" className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#f3edf9] disabled:opacity-40" disabled={isSubmitting || quantity >= Number(product.stock)} onClick={() => onUpdateDirectQuantity(Math.min(Number(product.stock), quantity + 1))} type="button"><Icon name="plus" size={13} /></button>
                      </div>
                    )}
                  </div>
                </div>
                <p className="mt-2 text-right text-sm font-bold text-[#181322]">{formatPrice(Number(product.price) * quantity)}</p>
              </div>
            ))}
          </div>
          <dl className="space-y-3 border-t border-[#efeaf5] pt-4 text-sm">
            <div className="flex justify-between gap-3 text-[#6e677a]"><dt>Jumlah Produk</dt><dd>{itemCount}</dd></div>
            <div className="flex justify-between gap-3 border-t border-[#efeaf5] pt-3 text-base font-extrabold"><dt>Total</dt><dd className="text-[#633e9e]">{formatPrice(subtotal)}</dd></div>
          </dl>
          <p className="mt-3 text-xs leading-relaxed text-[#6e677a]">Total akhir mengikuti harga produk yang dihitung server saat pesanan dibuat.</p>
          <button className="mt-5 flex h-12 w-full items-center justify-center rounded-2xl bg-[#633e9e] px-4 text-sm font-bold text-white hover:bg-[#4e2d83] disabled:cursor-not-allowed disabled:opacity-50" disabled={isSubmitting || invalidItem} type="submit">
            {isSubmitting ? 'Memproses Pesanan...' : isAuthenticated ? 'Buat Pesanan' : 'Masuk untuk Checkout'}
          </button>
        </aside>
      </form>
    </div>
  )
}
