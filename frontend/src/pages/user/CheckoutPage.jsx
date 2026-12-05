import { useMemo, useState } from 'react'
import { useNavigate, useOutletContext, useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import Icon from '../../components/shared/Icon'
import formatPrice from '../../components/shared/formatPrice'
import {
  formatPaymentMethod,
  PAYMENT_OPTIONS,
} from '../../components/shared/paymentMethod'
import ProductImage from '../../components/user/ProductImage'
import { getApiErrorMessage } from '../../utils/apiClient'
import { useAuth } from '../../utils/AuthContext'
import { useCart } from '../../utils/CartContext'
import { useOrders } from '../../utils/OrderContext'
import { enrichProduct } from '../../utils/catalogData'
import {
  deleteSavedAddress,
  formatShippingAddressText,
  getSavedAddresses,
  saveShippingAddress,
} from '../../utils/shippingStorage'
import useDocumentSeo from '../../utils/useDocumentSeo'

const INPUT_CLASS =
  'mt-1.5 h-11 w-full rounded-xl border border-[#e3d9ef] bg-[#fcfbfe] px-3.5 text-sm text-[#181322] placeholder-[#9b92ab] outline-none transition-colors focus:border-[#633e9e] focus:bg-white'

const SHIPPING_OPTIONS = [
  {
    id: 'reguler',
    label: 'Pengiriman Reguler (2–4 hari)',
    costLabel: 'Gratis',
  },
  {
    id: 'ekspres',
    label: 'Pengiriman Ekspres (1–2 hari)',
    costLabel: 'Gratis',
  },
]

function buildInitialForm(savedAddresses, user) {
  const preferred =
    savedAddresses.find((item) => item.isDefault) || savedAddresses[0] || null

  if (preferred) {
    return {
      selectedAddressId: preferred.id,
      label: preferred.label || 'Rumah',
      recipientName: preferred.recipientName || user?.name || '',
      phone: preferred.phone || '',
      city: preferred.city || '',
      postalCode: preferred.postalCode || '',
      streetAddress: preferred.streetAddress || '',
      notes: preferred.notes || '',
    }
  }

  return {
    selectedAddressId: 'new',
    label: 'Rumah',
    recipientName: user?.name || '',
    phone: '',
    city: '',
    postalCode: '',
    streetAddress: '',
    notes: '',
  }
}

export default function CheckoutPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const {
    clearDirectItem: onClearDirectItem,
    directCheckoutItem: directItem,
    openProductPage,
    updateDirectQuantity: onUpdateDirectQuantity,
  } = useOutletContext()
  const { isAuthenticated, user } = useAuth()
  const { cart } = useCart()
  const { checkout: onCheckout } = useOrders()

  const checkoutMode = searchParams.get('mode') === 'direct' ? 'direct' : 'cart'
  const onBack = () => {
    if (checkoutMode === 'direct' && directItem?.product) {
      openProductPage(directItem.product)
    } else {
      navigate('/')
    }
  }
  const onGoToDashboard = () => navigate('/profile')
  const onLogin = () => {
    const target = checkoutMode === 'direct' ? '/checkout?mode=direct' : '/checkout'
    navigate(`/login?redirect=${encodeURIComponent(target)}`)
  }
  const userId = user?.id || 'guest'
  const [savedAddresses, setSavedAddresses] = useState(() =>
    getSavedAddresses(userId),
  )
  const [form, setForm] = useState(() =>
    buildInitialForm(getSavedAddresses(userId), user),
  )
  const [shouldSaveAddress, setShouldSaveAddress] = useState(true)
  const [shippingMethod, setShippingMethod] = useState('reguler')
  const [paymentMethod, setPaymentMethod] = useState('qris')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [createdOrder, setCreatedOrder] = useState(null)

  const isDirectMode = checkoutMode === 'direct' && Boolean(directItem?.product)

  const checkoutItems = useMemo(() => {
    if (isDirectMode) {
      return [
        {
          id: `direct-${directItem.product.id}`,
          product: enrichProduct(directItem.product),
          quantity: Math.max(1, Number(directItem.quantity) || 1),
        },
      ]
    }
    return cart.map(({ cartItemId, product, quantity }) => ({
      id: cartItemId,
      product: enrichProduct(product),
      quantity: Math.max(1, Number(quantity) || 1),
    }))
  }, [cart, directItem, isDirectMode])

  const subtotal = useMemo(
    () =>
      checkoutItems.reduce(
        (sum, item) => sum + Number(item.product?.price || 0) * item.quantity,
        0,
      ),
    [checkoutItems],
  )

  useDocumentSeo({
    title: createdOrder ? 'Pesanan Berhasil | Aromatic' : 'Checkout | Aromatic',
    description:
      'Selesaikan pemesanan parfum Anda dengan alamat pengiriman tersimpan dan metode pembayaran pilihan di Aromatic.',
  })

  function handleSelectSavedAddress(address) {
    setForm({
      selectedAddressId: address.id,
      label: address.label || 'Rumah',
      recipientName: address.recipientName || '',
      phone: address.phone || '',
      city: address.city || '',
      postalCode: address.postalCode || '',
      streetAddress: address.streetAddress || '',
      notes: address.notes || '',
    })
  }

  function handleStartNewAddress() {
    setForm({
      selectedAddressId: 'new',
      label: 'Rumah',
      recipientName: user?.name || '',
      phone: '',
      city: '',
      postalCode: '',
      streetAddress: '',
      notes: '',
    })
  }

  function handleDeleteAddress(event, addressId) {
    event.stopPropagation()
    const next = deleteSavedAddress(userId, addressId)
    setSavedAddresses(next)
    if (form.selectedAddressId === addressId) {
      setForm(buildInitialForm(next, user))
    }
  }

  function handleFieldChange(event) {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (checkoutItems.length === 0 || isSubmitting) return

    if (!isAuthenticated) {
      onLogin()
      return
    }

    setErrorMessage('')

    if (shouldSaveAddress) {
      const updated = saveShippingAddress(userId, {
        id: form.selectedAddressId !== 'new' ? form.selectedAddressId : undefined,
        label: form.label,
        recipientName: form.recipientName,
        phone: form.phone,
        city: form.city,
        postalCode: form.postalCode,
        streetAddress: form.streetAddress,
        notes: form.notes,
        isDefault: true,
      })
      setSavedAddresses(updated)
      if (updated[0]?.id) {
        setForm((prev) => ({ ...prev, selectedAddressId: updated[0].id }))
      }
    }

    const formattedAddress = formatShippingAddressText(form)
    setIsSubmitting(true)

    try {
      const order = await onCheckout({
        paymentMethod,
        shippingAddress: formattedAddress,
        ...(isDirectMode
          ? {
              items: checkoutItems.map((item) => ({
                product_id: item.product.id,
                quantity: item.quantity,
              })),
            }
          : {}),
      })

      if (isDirectMode) {
        onClearDirectItem()
      }
      setCreatedOrder(order)
      toast.success('Pesanan berhasil dibuat!')
    } catch (error) {
      const message = getApiErrorMessage(error, 'Gagal memproses checkout.')
      setErrorMessage(message)
      toast.error(message)
    } finally {
      setIsSubmitting(false)
    }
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

        {createdOrder.payment_method === 'transfer_bank' && (
          <div className="rounded-2xl border border-dashed border-[#d6c4ee] bg-[#faf7fd] px-5 py-7 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-white text-[#633e9e]">
              <Icon name="package" size={26} />
            </span>
            <h2 className="mt-3 text-base font-bold text-[#181322]">
              Pembayaran Transfer Bank
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#6e677a] sm:text-sm">
              Silakan lakukan transfer sesuai nominal total ke rekening toko. Admin akan memverifikasi pembayaran Anda di dashboard.
            </p>
          </div>
        )}

        <dl className="space-y-3 rounded-2xl border border-[#efeaf5] bg-white p-5 text-xs sm:text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-[#6e677a]">Status Pesanan</dt>
            <dd className="rounded-full bg-[#fff7e6] px-3 py-0.5 text-xs font-bold text-[#9a6700] uppercase">
              Menunggu Verifikasi
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-[#6e677a]">Metode Pembayaran</dt>
            <dd className="font-bold text-[#181322]">
              {formatPaymentMethod(createdOrder.payment_method)}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-[#6e677a]">Alamat Pengiriman</dt>
            <dd className="max-w-sm text-right font-medium text-[#181322]">
              {createdOrder.shipping_address}
            </dd>
          </div>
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
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f2ecf9] pb-4">
        <div className="flex items-center gap-3">
          <button
            aria-label="Kembali"
            className="inline-flex h-10 items-center gap-2 rounded-full bg-[#f4effa] px-3.5 text-xs font-bold text-[#181322] transition-colors hover:bg-[#e8ddf6]"
            onClick={onBack}
            type="button"
          >
            <Icon name="arrowLeft" size={18} />
            <span>Kembali</span>
          </button>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-[#181322] uppercase sm:text-2xl">
              CHECKOUT
            </h1>
            <p className="text-xs text-[#6e677a]">
              {isDirectMode
                ? 'Pembelian langsung (tanpa menambah keranjang)'
                : `Checkout dari keranjang (${checkoutItems.length} produk)`}
            </p>
          </div>
        </div>
      </div>

      {!isAuthenticated && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#dfd2ef] bg-[#f7f2fc] p-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-bold text-[#181322]">
              Masuk untuk menyelesaikan pesanan
            </p>
            <p className="mt-0.5 text-xs text-[#6e677a]">
              Data alamat yang Anda isi tetap tersimpan dan Anda akan kembali ke halaman ini setelah masuk.
            </p>
          </div>
          <button
            className="shrink-0 rounded-full bg-[#6b43a8] px-5 py-2.5 text-xs font-bold tracking-wider text-white uppercase transition-colors hover:bg-[#57348f]"
            onClick={onLogin}
            type="button"
          >
            Masuk / Daftar
          </button>
        </div>
      )}

      {errorMessage && (
        <p
          className="rounded-2xl border border-[#f1c4cd] bg-[#fdf2f4] px-4 py-3 text-xs font-semibold text-[#b42c47]"
          role="alert"
        >
          {errorMessage}
        </p>
      )}

      <form
        className="grid grid-cols-1 gap-6 lg:grid-cols-[1.35fr_0.95fr] lg:items-start lg:gap-8"
        onSubmit={handleSubmit}
      >
        {/* Left Column: Saved Addresses + Shipping Form + Payment */}
        <div className="space-y-6">
          {/* Saved Addresses Section */}
          <section className="rounded-2xl border border-[#efeaf5] bg-[#fcfbfe] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-extrabold tracking-wider text-[#181322] uppercase">
                  Alamat Tersimpan
                </h2>
                <p className="mt-0.5 text-xs text-[#6e677a]">
                  Pilih alamat tersimpan atau isi alamat pengiriman baru
                </p>
              </div>
              <button
                className="inline-flex items-center gap-1.5 rounded-full border border-[#dfd2ef] bg-white px-3.5 py-1.5 text-xs font-bold text-[#633e9e] transition-colors hover:bg-[#f4effa]"
                onClick={handleStartNewAddress}
                type="button"
              >
                <Icon name="plus" size={14} />
                <span>Alamat Baru</span>
              </button>
            </div>

            {savedAddresses.length > 0 && (
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {savedAddresses.map((address) => {
                  const isSelected = form.selectedAddressId === address.id
                  return (
                    <div
                      className={`group relative cursor-pointer rounded-2xl border p-3.5 transition-all ${
                        isSelected
                          ? 'border-[#633e9e] bg-white shadow-[0_6px_18px_rgba(99,62,158,0.1)]'
                          : 'border-[#efeaf5] bg-white/80 hover:border-[#d5c5eb]'
                      }`}
                      key={address.id}
                      onClick={() => handleSelectSavedAddress(address)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          handleSelectSavedAddress(address)
                        }
                      }}
                      role="button"
                      tabIndex={0}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="rounded-full bg-[#f4effa] px-2.5 py-0.5 text-[10px] font-bold text-[#633e9e] uppercase">
                            {address.label || 'Rumah'}
                          </span>
                          {address.isDefault && (
                            <span className="text-[10px] font-bold text-[#24663b]">
                              Utama
                            </span>
                          )}
                        </div>
                        <button
                          aria-label={`Hapus alamat ${address.label}`}
                          className="flex h-7 w-7 items-center justify-center rounded-full text-[#8c839b] hover:bg-[#fdf2f4] hover:text-[#c93b55]"
                          onClick={(e) => handleDeleteAddress(e, address.id)}
                          type="button"
                        >
                          <Icon name="trash" size={14} />
                        </button>
                      </div>
                      <p className="mt-2 truncate text-xs font-bold text-[#181322]">
                        {address.recipientName} • {address.phone}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-[#6e677a]">
                        {[address.streetAddress, address.city, address.postalCode]
                          .filter(Boolean)
                          .join(', ')}
                      </p>
                    </div>
                  )
                })}
              </div>
            )}
          </section>

          {/* Shipping Form */}
          <section className="rounded-2xl border border-[#efeaf5] bg-white p-5">
            <h2 className="border-b border-[#f2ecf9] pb-3 text-sm font-extrabold tracking-wider text-[#181322] uppercase">
              Informasi Pengiriman
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block text-xs font-bold tracking-wide text-[#3d344c] uppercase">
                Label Alamat
                <input
                  className={INPUT_CLASS}
                  name="label"
                  onChange={handleFieldChange}
                  placeholder="Contoh: Rumah, Kantor"
                  required
                  type="text"
                  value={form.label}
                />
              </label>

              <label className="block text-xs font-bold tracking-wide text-[#3d344c] uppercase">
                Nama Lengkap Penerima
                <input
                  autoComplete="name"
                  className={INPUT_CLASS}
                  name="recipientName"
                  onChange={handleFieldChange}
                  placeholder="Nama lengkap penerima"
                  required
                  type="text"
                  value={form.recipientName}
                />
              </label>

              <label className="block text-xs font-bold tracking-wide text-[#3d344c] uppercase">
                Nomor Telepon / WhatsApp
                <input
                  autoComplete="tel"
                  className={INPUT_CLASS}
                  name="phone"
                  onChange={handleFieldChange}
                  placeholder="0812xxxxxxxx"
                  required
                  type="tel"
                  value={form.phone}
                />
              </label>

              <label className="block text-xs font-bold tracking-wide text-[#3d344c] uppercase">
                Kota / Kecamatan
                <input
                  autoComplete="address-level2"
                  className={INPUT_CLASS}
                  name="city"
                  onChange={handleFieldChange}
                  placeholder="Contoh: Jakarta Selatan, Tebet"
                  required
                  type="text"
                  value={form.city}
                />
              </label>

              <label className="block text-xs font-bold tracking-wide text-[#3d344c] uppercase sm:col-span-2">
                Alamat Lengkap
                <textarea
                  autoComplete="street-address"
                  className="mt-1.5 min-h-24 w-full rounded-xl border border-[#e3d9ef] bg-[#fcfbfe] px-3.5 py-2.5 text-sm text-[#181322] placeholder-[#9b92ab] outline-none transition-colors focus:border-[#633e9e] focus:bg-white"
                  name="streetAddress"
                  onChange={handleFieldChange}
                  placeholder="Nama jalan, nomor rumah, RT/RW, patokan"
                  required
                  value={form.streetAddress}
                />
              </label>

              <label className="block text-xs font-bold tracking-wide text-[#3d344c] uppercase">
                Kode Pos
                <input
                  autoComplete="postal-code"
                  className={INPUT_CLASS}
                  name="postalCode"
                  onChange={handleFieldChange}
                  placeholder="12810"
                  required
                  type="text"
                  value={form.postalCode}
                />
              </label>

              <label className="block text-xs font-bold tracking-wide text-[#3d344c] uppercase">
                Catatan untuk Kurir (Opsional)
                <input
                  className={INPUT_CLASS}
                  name="notes"
                  onChange={handleFieldChange}
                  placeholder="Contoh: Titip di pos satpam"
                  type="text"
                  value={form.notes}
                />
              </label>
            </div>

            <label className="mt-4 flex cursor-pointer items-center gap-2.5 text-xs font-semibold text-[#4c435c]">
              <input
                checked={shouldSaveAddress}
                className="h-4 w-4 accent-[#633e9e]"
                onChange={(event) => setShouldSaveAddress(event.target.checked)}
                type="checkbox"
              />
              <span>
                Simpan nama, nomor telepon, dan alamat ini untuk checkout berikutnya
              </span>
            </label>
          </section>

          {/* Shipping & Payment Methods */}
          <section className="grid grid-cols-1 gap-4 rounded-2xl border border-[#efeaf5] bg-white p-5 sm:grid-cols-2">
            <div>
              <h2 className="text-xs font-extrabold tracking-wider text-[#181322] uppercase">
                Opsi Pengiriman
              </h2>
              <div className="mt-3 space-y-2">
                {SHIPPING_OPTIONS.map((option) => (
                  <label
                    className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border p-3 text-xs transition-colors ${
                      shippingMethod === option.id
                        ? 'border-[#633e9e] bg-[#faf7fd]'
                        : 'border-[#efeaf5] hover:bg-[#fcfbfe]'
                    }`}
                    key={option.id}
                  >
                    <span className="flex items-center gap-2">
                      <input
                        checked={shippingMethod === option.id}
                        className="accent-[#633e9e]"
                        name="shippingMethod"
                        onChange={() => setShippingMethod(option.id)}
                        type="radio"
                      />
                      <span className="font-semibold text-[#181322]">
                        {option.label}
                      </span>
                    </span>
                    <strong className="text-[#24663b]">{option.costLabel}</strong>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-xs font-extrabold tracking-wider text-[#181322] uppercase">
                Metode Pembayaran
              </h2>
              <div className="mt-3 space-y-2">
                {PAYMENT_OPTIONS.map((option) => (
                  <label
                    className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-xs transition-colors ${
                      paymentMethod === option.id
                        ? 'border-[#633e9e] bg-[#faf7fd]'
                        : 'border-[#efeaf5] hover:bg-[#fcfbfe]'
                    }`}
                    key={option.id}
                  >
                    <input
                      checked={paymentMethod === option.id}
                      className="mt-0.5 accent-[#633e9e]"
                      name="paymentMethod"
                      onChange={(event) => setPaymentMethod(event.target.value)}
                      type="radio"
                      value={option.id}
                    />
                    <span>
                      <strong className="block text-[#181322]">
                        {option.label}
                      </strong>
                      <span className="block text-[11px] text-[#6e677a]">
                        {option.description}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Order Summary */}
        <aside className="rounded-2xl border border-[#efeaf5] bg-[#fcfbfe] p-5 lg:sticky lg:top-24">
          <h2 className="border-b border-[#efeaf5] pb-3 text-sm font-extrabold tracking-wider text-[#181322] uppercase">
            Ringkasan Pesanan
          </h2>

          <div className="mt-4 divide-y divide-[#f2ecf9]">
            {checkoutItems.map(({ id, product, quantity }) => (
              <div className="flex items-center justify-between gap-3 py-3" key={id}>
                <div className="flex min-w-0 items-center gap-3">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#f4effa]">
                    <ProductImage product={product} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="truncate text-xs font-bold text-[#181322] sm:text-sm">
                      {product.name}
                    </h3>
                    <p className="mt-0.5 text-[11px] text-[#6e677a]">
                      {formatPrice(product.price)}
                      {product.volume_ml ? ` • ${product.volume_ml} ml` : ''}
                    </p>
                    {isDirectMode ? (
                      <div className="mt-1.5 inline-flex items-center gap-1.5">
                        <button
                          aria-label="Kurangi jumlah"
                          className="flex h-6 w-6 items-center justify-center rounded-md bg-[#f3edf9] text-[#181322] disabled:opacity-40"
                          disabled={quantity <= 1}
                          onClick={() =>
                            onUpdateDirectQuantity(Math.max(1, quantity - 1))
                          }
                          type="button"
                        >
                          <Icon name="minus" size={12} />
                        </button>
                        <span className="min-w-5 text-center text-xs font-bold tabular-nums">
                          {quantity}
                        </span>
                        <button
                          aria-label="Tambah jumlah"
                          className="flex h-6 w-6 items-center justify-center rounded-md bg-[#f3edf9] text-[#181322] disabled:opacity-40"
                          disabled={quantity >= (product.stock || 99)}
                          onClick={() =>
                            onUpdateDirectQuantity(
                              Math.min(product.stock || 99, quantity + 1),
                            )
                          }
                          type="button"
                        >
                          <Icon name="plus" size={12} />
                        </button>
                      </div>
                    ) : (
                      <span className="mt-0.5 block text-[11px] font-semibold text-[#633e9e]">
                        Jumlah: {quantity}
                      </span>
                    )}
                  </div>
                </div>
                <strong className="shrink-0 text-xs font-extrabold text-[#181322] sm:text-sm">
                  {formatPrice(Number(product.price) * quantity)}
                </strong>
              </div>
            ))}
          </div>

          <dl className="mt-4 space-y-2.5 border-t border-[#efeaf5] pt-4 text-xs sm:text-sm">
            <div className="flex justify-between text-[#6e677a]">
              <dt>Subtotal Produk</dt>
              <dd className="font-semibold text-[#181322]">
                {formatPrice(subtotal)}
              </dd>
            </div>
            <div className="flex justify-between text-[#6e677a]">
              <dt>Biaya Pengiriman</dt>
              <dd className="font-bold text-[#24663b]">Gratis</dd>
            </div>
            <div className="flex justify-between border-t border-[#efeaf5] pt-3 text-base">
              <dt className="font-extrabold text-[#181322]">Total</dt>
              <dd className="font-extrabold text-[#633e9e]">
                {formatPrice(subtotal)}
              </dd>
            </div>
          </dl>

          <button
            className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#6b43a8] px-6 text-xs font-bold tracking-wider text-white uppercase shadow-[0_10px_24px_rgba(107,67,168,0.28)] transition-all hover:bg-[#57348f] disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
            disabled={isSubmitting}
            type="submit"
          >
            <Icon name="bag" size={18} />
            <span>
              {!isAuthenticated
                ? 'Masuk untuk Checkout'
                : isSubmitting
                  ? 'Memproses Pesanan…'
                  : `Buat Pesanan • ${formatPrice(subtotal)}`}
            </span>
          </button>
        </aside>
      </form>
    </div>
  )
}
