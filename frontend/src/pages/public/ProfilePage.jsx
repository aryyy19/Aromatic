import { useEffect, useMemo, useState } from 'react'
import Icon from '../../components/common/Icon'
import { getUserOrders } from '../../api/authApi'
import formatPrice from '../../components/common/formatPrice'
import ProductCard from '../../components/catalog/ProductCard'
import ProductImage from '../../components/catalog/ProductImage'
import {
  enrichProduct,
  FALLBACK_PRODUCTS,
} from '../../context/catalogData'
import {
  deleteSavedAddress,
  getSavedAddresses,
} from '../../utils/shippingStorage'
import useDocumentSeo from '../../utils/useDocumentSeo'

const ORDER_STATUS_LABELS = {
  pending: 'Menunggu',
  paid: 'Dibayar',
  shipped: 'Dikirim',
  completed: 'Selesai',
  cancelled: 'Dibatalkan',
}

const ORDER_STATUS_STYLES = {
  pending: 'bg-[#fff7e6] text-[#9a6700]',
  paid: 'bg-[#eef6ff] text-[#1d5fa7]',
  shipped: 'bg-[#f3edf9] text-[#633e9e]',
  completed: 'bg-[#eefaf1] text-[#24663b]',
  cancelled: 'bg-[#fdf2f4] text-[#b42c47]',
}

const ORDER_TIMELINE_STEPS = [
  { key: 'pending', label: 'Menunggu' },
  { key: 'paid', label: 'Dibayar' },
  { key: 'shipped', label: 'Dikirim' },
  { key: 'completed', label: 'Selesai' },
]

const GENDER_PREFERENCE_LABELS = {
  male: 'Parfum Pria',
  female: 'Parfum Wanita',
  all: 'Semua Aroma',
}

const DASHBOARD_TABS = [
  { id: 'overview', label: 'Ringkasan', icon: 'grid' },
  { id: 'orders', label: 'Pesanan', icon: 'package' },
  { id: 'wishlist', label: 'Favorit', icon: 'heart' },
  { id: 'account', label: 'Data Akun', icon: 'user' },
]

function getUserInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'PS'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

function formatMemberDate(value, withTime = false) {
  if (!value) return 'Baru bergabung'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Aktif'
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    ...(withTime ? { timeStyle: 'short' } : {}),
  }).format(date)
}

function OrderStatusTimeline({ status }) {
  if (status === 'cancelled') {
    return (
      <div className="rounded-xl bg-[#fdf2f4] px-3 py-2 text-xs font-semibold text-[#b42c47]">
        Pesanan ini dibatalkan.
      </div>
    )
  }

  const activeIndex = Math.max(
    0,
    ORDER_TIMELINE_STEPS.findIndex((step) => step.key === status),
  )

  return (
    <div className="grid grid-cols-4 gap-1.5 rounded-xl bg-[#faf7fd] p-2.5">
      {ORDER_TIMELINE_STEPS.map((step, index) => {
        const isReached = index <= activeIndex
        return (
          <div key={step.key} className="flex flex-col items-center text-center">
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-extrabold ${
                isReached
                  ? 'bg-[#633e9e] text-white'
                  : 'bg-[#e9e0f5] text-[#8c839b]'
              }`}
            >
              {isReached ? <Icon name="check" size={12} strokeWidth={2.4} /> : index + 1}
            </span>
            <span
              className={`mt-1 text-[10px] font-bold ${
                isReached ? 'text-[#181322]' : 'text-[#8c839b]'
              }`}
            >
              {step.label}
            </span>
          </div>
        )
      })}
    </div>
  )
}

function OrderCard({ isExpanded, onToggle, order }) {
  const items = Array.isArray(order.items) ? order.items : []
  const totalQuantity = items.reduce((sum, item) => sum + Number(item.quantity || 0), 0)

  return (
    <article className="overflow-hidden rounded-2xl border border-[#efeaf5] bg-white transition-colors hover:border-[#dfd2ef]">
      <button
        aria-expanded={isExpanded}
        className="flex w-full flex-col gap-3 p-4 text-left"
        onClick={onToggle}
        type="button"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f4effa] text-[#633e9e]">
              <Icon name="package" size={17} />
            </span>
            <div>
              <span className="block text-sm font-extrabold text-[#181322]">
                {order.order_number}
              </span>
              <span className="block text-[11px] text-[#6e677a]">
                {formatMemberDate(order.created_at, true)}
                {totalQuantity > 0 ? ` • ${totalQuantity} item` : ''}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase ${
                ORDER_STATUS_STYLES[order.status] || 'bg-[#f3edf9] text-[#633e9e]'
              }`}
            >
              {ORDER_STATUS_LABELS[order.status] || order.status}
            </span>
            <span
              className={`text-[#6e677a] transition-transform duration-200 ${
                isExpanded ? 'rotate-90 text-[#633e9e]' : ''
              }`}
            >
              <Icon name="chevronRight" size={16} />
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#f5f0fa] pt-2.5 text-xs">
          <span className="text-[#6e677a]">
            Metode: <strong className="text-[#181322]">{order.payment_method || 'QRIS'}</strong>
          </span>
          <strong className="text-sm font-extrabold text-[#633e9e]">
            {formatPrice(order.total_price)}
          </strong>
        </div>
      </button>

      {isExpanded && (
        <div className="space-y-4 border-t border-[#f2ecf9] bg-[#fcfbfe] p-4">
          <OrderStatusTimeline status={order.status} />

          {order.shipping_address && (
            <div className="flex items-start gap-2.5 rounded-xl border border-[#efeaf5] bg-white p-3 text-xs">
              <span className="mt-0.5 shrink-0 text-[#633e9e]">
                <Icon name="mapPin" size={15} />
              </span>
              <div>
                <span className="block text-[10px] font-bold tracking-wider text-[#8c839b] uppercase">
                  Alamat Pengiriman
                </span>
                <p className="mt-0.5 leading-relaxed text-[#181322]">
                  {order.shipping_address}
                </p>
              </div>
            </div>
          )}

          {items.length > 0 && (
            <div className="space-y-2">
              <span className="block text-[10px] font-bold tracking-wider text-[#8c839b] uppercase">
                Rincian Parfum
              </span>
              <div className="divide-y divide-[#f2ecf9] rounded-xl border border-[#efeaf5] bg-white">
                {items.map((item) => {
                  const enrichedProduct = item.product
                    ? enrichProduct(item.product)
                    : null
                  return (
                    <div
                      className="flex items-center justify-between gap-3 p-3"
                      key={item.id}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[#f4effa]">
                          <ProductImage product={enrichedProduct} />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-[#181322]">
                            {enrichedProduct?.name || 'Produk Parfum'}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#6e677a]">
                            {item.quantity} × {formatPrice(item.price)}
                          </p>
                        </div>
                      </div>
                      <strong className="shrink-0 text-xs font-extrabold text-[#181322]">
                        {formatPrice(
                          item.subtotal ?? Number(item.price) * Number(item.quantity),
                        )}
                      </strong>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </article>
  )
}

export default function ProfilePage({
  cart = [],
  cartCount,
  catalogProducts = [],
  compareIds = [],
  isCheckingAuth,
  onBack,
  onLogin,
  onLogout,
  onOpenAdmin,
  onOpenCart,
  onProductOpen,
  onToggleCompare,
  onToggleWishlist,
  token,
  user,
  wishlistIds = [],
}) {
  const isAdmin = user?.role === 'admin'
  const [activeDashboardTab, setActiveDashboardTab] = useState('overview')
  const [statusFilter, setStatusFilter] = useState('all')
  const [expandedOrderId, setExpandedOrderId] = useState(null)
  const [orderPage, setOrderPage] = useState(1)
  const [orders, setOrders] = useState([])
  const [ordersMeta, setOrdersMeta] = useState({
    current_page: 1,
    last_page: 1,
    total: 0,
  })
  const [isOrdersLoading, setIsOrdersLoading] = useState(Boolean(token) && !isAdmin)
  const [ordersError, setOrdersError] = useState('')
  const [reloadOrdersKey, setReloadOrdersKey] = useState(0)
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [savedAddresses, setSavedAddresses] = useState(() =>
    getSavedAddresses(user?.id || 'guest'),
  )

  useDocumentSeo({
    title: isAdmin
      ? `Profil Admin — ${user?.name || 'Administrator'} | Aromatic`
      : user?.name
        ? `Dashboard ${user.name} | Aromatic`
        : 'Dashboard User | Aromatic',
    description: isAdmin
      ? 'Profil akun administrator Aromatic dengan akses ke panel pengelolaan toko.'
      : 'Dashboard pengguna Aromatic berisi ringkasan akun, riwayat pesanan, daftar favorit, dan keranjang belanja Anda.',
  })

  useEffect(() => {
    if (!token || isAdmin) return undefined

    const controller = new AbortController()

    Promise.resolve().then(async () => {
      if (controller.signal.aborted) return
      setIsOrdersLoading(true)
      setOrdersError('')

      try {
        const payload = await getUserOrders(token, orderPage, controller.signal)
        if (!controller.signal.aborted) {
          const list = Array.isArray(payload.data) ? payload.data : []
          setOrders(list)
          setOrdersMeta({
            current_page: payload.meta?.current_page ?? orderPage,
            last_page: payload.meta?.last_page ?? 1,
            total: payload.meta?.total ?? list.length,
          })
          if (list.length > 0) {
            setExpandedOrderId((prev) => prev ?? list[0].id)
          }
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setOrdersError(error.message)
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsOrdersLoading(false)
        }
      }
    })

    return () => controller.abort()
  }, [isAdmin, orderPage, reloadOrdersKey, token])

  const wishlistedProducts = useMemo(() => {
    const pool = catalogProducts.length > 0 ? catalogProducts : FALLBACK_PRODUCTS
    const matched = pool.filter((item) => wishlistIds.includes(item.id))
    if (matched.length > 0 || catalogProducts.length === 0) return matched
    return FALLBACK_PRODUCTS.filter((item) => wishlistIds.includes(item.id))
  }, [catalogProducts, wishlistIds])

  const totalSpent = useMemo(
    () =>
      orders
        .filter((order) => order.status !== 'cancelled')
        .reduce((sum, order) => sum + Number(order.total_price || 0), 0),
    [orders],
  )

  const cartSubtotal = useMemo(
    () =>
      cart.reduce(
        (sum, item) => sum + Number(item.product?.price || 0) * Number(item.quantity || 0),
        0,
      ),
    [cart],
  )

  const filteredOrders = useMemo(() => {
    if (statusFilter === 'all') return orders
    return orders.filter((order) => order.status === statusFilter)
  }, [orders, statusFilter])

  async function handleLogoutClick() {
    setIsLoggingOut(true)
    try {
      await onLogout()
      onBack()
    } finally {
      setIsLoggingOut(false)
    }
  }

  if (isCheckingAuth) {
    return (
      <div className="flex min-h-64 items-center justify-center text-sm text-[#6e677a]">
        Memeriksa sesi akun…
      </div>
    )
  }

  if (!user) {
    return (
      <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-[#dfd3ef] bg-[#fcfbfe] px-6 py-12 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#f3edf9] text-[#633e9e]">
          <Icon name="login" size={24} />
        </span>
        <h1 className="mt-4 text-lg font-extrabold text-[#181322]">
          Masuk untuk Membuka Dashboard User
        </h1>
        <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#6e677a] sm:text-sm">
          Silakan masuk terlebih dahulu untuk melihat data akun, riwayat pesanan, status pengiriman, dan parfum favorit Anda.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            className="rounded-full bg-[#6b43a8] px-6 py-2.5 text-xs font-bold tracking-wider text-white uppercase transition-colors hover:bg-[#57348f]"
            onClick={onLogin}
            type="button"
          >
            Masuk / Daftar
          </button>
          <button
            className="rounded-full border border-[#e3d7f3] bg-white px-5 py-2.5 text-xs font-bold tracking-wider text-[#181322] uppercase transition-colors hover:bg-[#f4effa]"
            onClick={onBack}
            type="button"
          >
            Kembali ke Toko
          </button>
        </div>
      </div>
    )
  }

  const initials = getUserInitials(user?.name)

  if (isAdmin) {
    return (
      <div className="space-y-6">
        {/* Top Bar Admin */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f2ecf9] pb-4">
          <div className="flex items-center gap-3">
            <button
              aria-label="Kembali ke toko"
              className="inline-flex h-10 items-center gap-2 rounded-full bg-[#f4effa] px-3.5 text-xs font-bold text-[#181322] transition-colors hover:bg-[#e8ddf6]"
              onClick={onBack}
              type="button"
            >
              <Icon name="arrowLeft" size={18} />
              <span>Kembali</span>
            </button>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-[#181322] uppercase sm:text-2xl">
                PROFIL ADMIN
              </h1>
              <p className="text-xs text-[#6e677a]">
                Informasi akun administrator dan akses panel pengelolaan toko
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              className="inline-flex h-10 items-center gap-2 rounded-full bg-[#181322] px-4 text-xs font-bold text-white transition-colors hover:bg-[#2a213b]"
              onClick={onOpenAdmin}
              type="button"
            >
              <Icon name="shield" size={15} />
              <span>Panel Admin</span>
            </button>
            <button
              className="inline-flex h-10 items-center gap-2 rounded-full border border-[#f1c4cd] bg-[#fdf2f4] px-4 text-xs font-bold text-[#c93b55] transition-colors hover:bg-[#fbe3e8] disabled:opacity-60"
              disabled={isLoggingOut}
              onClick={handleLogoutClick}
              type="button"
            >
              <Icon name="logout" size={15} />
              <span>{isLoggingOut ? 'Keluar…' : 'Keluar'}</span>
            </button>
          </div>
        </div>

        {/* Welcome Admin Card */}
        <section className="rounded-3xl border border-[#ece3f6] bg-gradient-to-br from-[#faf8fd] via-[#f5effb] to-[#ede3f7] p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#181322] text-xl font-extrabold text-white shadow-sm">
                {initials}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate text-lg font-extrabold text-[#181322] sm:text-xl">
                    Halo, {user?.name}
                  </h2>
                  <span className="rounded-full bg-[#181322] px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-white uppercase">
                    Admin
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-[#6e677a] sm:text-sm">
                  {user?.email}
                </p>
                <p className="mt-1 text-[11px] font-medium text-[#7c7488]">
                  Bergabung sejak {formatMemberDate(user?.created_at)} • Hak Akses:{' '}
                  <strong className="text-[#181322]">Administrator Penuh</strong>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                className="inline-flex h-10 items-center gap-2 rounded-full bg-[#6b43a8] px-5 text-xs font-bold tracking-wide text-white uppercase shadow-sm transition-colors hover:bg-[#57348f]"
                onClick={onOpenAdmin}
                type="button"
              >
                <Icon name="shield" size={15} />
                <span>Buka Dashboard Admin</span>
              </button>
              <button
                className="inline-flex h-10 items-center gap-2 rounded-full border border-[#dfd2ef] bg-white px-4 text-xs font-bold text-[#181322] transition-colors hover:bg-[#f4effa]"
                onClick={onBack}
                type="button"
              >
                <Icon name="home" size={15} />
                <span>Etalase Toko</span>
              </button>
            </div>
          </div>
        </section>

        {/* Admin Identity & Access Panel */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-[#efeaf5] bg-[#fcfbfe] p-5">
            <h2 className="border-b border-[#efeaf5] pb-3 text-sm font-extrabold tracking-wider text-[#181322] uppercase">
              Identitas Administrator
            </h2>
            <dl className="mt-4 space-y-3 text-xs sm:text-sm">
              {[
                { label: 'ID Akun', value: `#${user.id}` },
                { label: 'Nama Lengkap', value: user.name },
                { label: 'Alamat Email', value: user.email },
                { label: 'Peran Akun', value: 'Administrator' },
                { label: 'Status Sesi', value: 'Aktif' },
                {
                  label: 'Bergabung Sejak',
                  value: formatMemberDate(user.created_at),
                },
              ].map((row) => (
                <div
                  className="flex items-center justify-between gap-4 rounded-xl border border-[#efeaf5] bg-white px-4 py-3"
                  key={row.label}
                >
                  <dt className="text-[#6e677a]">{row.label}</dt>
                  <dd className="text-right font-bold text-[#181322]">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="flex flex-col justify-between rounded-2xl border border-[#efeaf5] bg-[#fcfbfe] p-5">
            <div>
              <h2 className="border-b border-[#efeaf5] pb-3 text-sm font-extrabold tracking-wider text-[#181322] uppercase">
                Akses Pengelolaan & Sesi
              </h2>
              <p className="mt-4 text-xs leading-relaxed text-[#6e677a] sm:text-sm">
                Akun administrator difokuskan untuk mengelola katalog parfum, galeri foto, kategori, statistik penjualan, dan status pesanan pelanggan melalui Dashboard Admin.
              </p>

              <div className="mt-5 space-y-2.5">
                <button
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-[#181322] px-5 text-xs font-bold tracking-wider text-white uppercase transition-colors hover:bg-[#2a213b]"
                  onClick={onOpenAdmin}
                  type="button"
                >
                  <Icon name="shield" size={16} />
                  <span>Masuk ke Dashboard Admin</span>
                </button>
                <button
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl border border-[#dfd2ef] bg-white px-5 text-xs font-bold tracking-wider text-[#181322] uppercase transition-colors hover:bg-[#f4effa]"
                  onClick={onBack}
                  type="button"
                >
                  <Icon name="home" size={16} />
                  <span>Lihat Etalase Toko</span>
                </button>
              </div>
            </div>

            <button
              className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-[#f1c4cd] bg-[#fdf2f4] px-6 text-xs font-bold tracking-wider text-[#c93b55] uppercase transition-colors hover:bg-[#fbe3e8] disabled:opacity-60"
              disabled={isLoggingOut}
              onClick={handleLogoutClick}
              type="button"
            >
              <Icon name="logout" size={17} />
              <span>{isLoggingOut ? 'Mengakhiri Sesi…' : 'Keluar dari Akun'}</span>
            </button>
          </section>
        </div>
      </div>
    )
  }

  const totalOrdersCount = ordersMeta.total || orders.length
  const activeOrdersCount = orders.filter((order) =>
    ['pending', 'paid', 'shipped'].includes(order.status),
  ).length

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f2ecf9] pb-4">
        <div className="flex items-center gap-3">
          <button
            aria-label="Kembali ke toko"
            className="inline-flex h-10 items-center gap-2 rounded-full bg-[#f4effa] px-3.5 text-xs font-bold text-[#181322] transition-colors hover:bg-[#e8ddf6]"
            onClick={onBack}
            type="button"
          >
            <Icon name="arrowLeft" size={18} />
            <span>Kembali</span>
          </button>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-[#181322] uppercase sm:text-2xl">
              DASHBOARD USER
            </h1>
            <p className="text-xs text-[#6e677a]">
              Kelola profil, pantau pesanan, dan akses favorit Anda
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isAdmin && (
            <button
              className="inline-flex h-10 items-center gap-2 rounded-full bg-[#181322] px-4 text-xs font-bold text-white transition-colors hover:bg-[#2a213b]"
              onClick={onOpenAdmin}
              type="button"
            >
              <Icon name="shield" size={15} />
              <span>Panel Admin</span>
            </button>
          )}
          <button
            className="inline-flex h-10 items-center gap-2 rounded-full border border-[#f1c4cd] bg-[#fdf2f4] px-4 text-xs font-bold text-[#c93b55] transition-colors hover:bg-[#fbe3e8] disabled:opacity-60"
            disabled={isLoggingOut}
            onClick={handleLogoutClick}
            type="button"
          >
            <Icon name="logout" size={15} />
            <span>{isLoggingOut ? 'Keluar…' : 'Keluar'}</span>
          </button>
        </div>
      </div>

      {/* Welcome Banner */}
      <section className="rounded-3xl border border-[#ece3f6] bg-gradient-to-br from-[#faf8fd] via-[#f5effb] to-[#ede3f7] p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#633e9e] text-xl font-extrabold text-white shadow-sm">
              {initials}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate text-lg font-extrabold text-[#181322] sm:text-xl">
                  Halo, {user?.name}
                </h2>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase ${
                    isAdmin
                      ? 'bg-[#181322] text-white'
                      : 'bg-[#e7dcf5] text-[#633e9e]'
                  }`}
                >
                  {isAdmin ? 'Admin' : 'Member'}
                </span>
              </div>
              <p className="mt-0.5 truncate text-xs text-[#6e677a] sm:text-sm">
                {user?.email}
              </p>
              <p className="mt-1 text-[11px] font-medium text-[#7c7488]">
                Bergabung sejak {formatMemberDate(user?.created_at)} • Preferensi:{' '}
                <strong className="text-[#181322]">
                  {GENDER_PREFERENCE_LABELS[user?.gender_preference] || 'Semua Aroma'}
                </strong>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              className="inline-flex h-10 items-center gap-2 rounded-full bg-[#6b43a8] px-4 text-xs font-bold tracking-wide text-white uppercase shadow-sm transition-colors hover:bg-[#57348f]"
              onClick={onBack}
              type="button"
            >
              <Icon name="sparkles" size={15} />
              <span>Belanja Parfum</span>
            </button>
            <button
              className="inline-flex h-10 items-center gap-2 rounded-full border border-[#dfd2ef] bg-white px-4 text-xs font-bold text-[#181322] transition-colors hover:bg-[#f4effa]"
              onClick={onOpenCart}
              type="button"
            >
              <Icon name="cart" size={15} />
              <span>Keranjang ({cartCount})</span>
            </button>
          </div>
        </div>
      </section>

      {/* Summary Stat Cards */}
      <section
        aria-label="Statistik akun pengguna"
        className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
      >
        <button
          className="rounded-2xl border border-[#efeaf5] bg-white p-4 text-left shadow-[0_4px_14px_rgba(24,19,34,0.03)] transition-all hover:border-[#d5c5eb] hover:bg-[#fcfbfe]"
          onClick={() => setActiveDashboardTab('orders')}
          type="button"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold tracking-wider text-[#7c7488] uppercase">
              Total Pesanan
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#f3edf9] text-[#633e9e]">
              <Icon name="package" size={16} />
            </span>
          </div>
          <strong className="mt-2.5 block text-2xl font-extrabold tabular-nums text-[#181322]">
            {totalOrdersCount}
          </strong>
          <span className="mt-0.5 block text-[11px] text-[#6e677a]">
            {activeOrdersCount > 0
              ? `${activeOrdersCount} pesanan aktif`
              : 'Lihat riwayat transaksi'}
          </span>
        </button>

        <div className="rounded-2xl border border-[#efeaf5] bg-white p-4 shadow-[0_4px_14px_rgba(24,19,34,0.03)]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold tracking-wider text-[#7c7488] uppercase">
              Total Belanja
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#f3edf9] text-[#633e9e]">
              <Icon name="bag" size={16} />
            </span>
          </div>
          <strong className="mt-2.5 block truncate text-xl font-extrabold tabular-nums text-[#181322] sm:text-2xl">
            {formatPrice(totalSpent)}
          </strong>
          <span className="mt-0.5 block text-[11px] text-[#6e677a]">
            Akumulasi pesanan valid
          </span>
        </div>

        <button
          className="rounded-2xl border border-[#efeaf5] bg-white p-4 text-left shadow-[0_4px_14px_rgba(24,19,34,0.03)] transition-all hover:border-[#d5c5eb] hover:bg-[#fcfbfe]"
          onClick={() => setActiveDashboardTab('wishlist')}
          type="button"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold tracking-wider text-[#7c7488] uppercase">
              Parfum Favorit
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#f3edf9] text-[#633e9e]">
              <Icon filled name="heart" size={16} />
            </span>
          </div>
          <strong className="mt-2.5 block text-2xl font-extrabold tabular-nums text-[#181322]">
            {wishlistedProducts.length}
          </strong>
          <span className="mt-0.5 block text-[11px] text-[#6e677a]">
            Tersimpan di daftar favorit
          </span>
        </button>

        <button
          className="rounded-2xl border border-[#efeaf5] bg-white p-4 text-left shadow-[0_4px_14px_rgba(24,19,34,0.03)] transition-all hover:border-[#d5c5eb] hover:bg-[#fcfbfe]"
          onClick={onOpenCart}
          type="button"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold tracking-wider text-[#7c7488] uppercase">
              Keranjang
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#f3edf9] text-[#633e9e]">
              <Icon name="cart" size={16} />
            </span>
          </div>
          <strong className="mt-2.5 block text-2xl font-extrabold tabular-nums text-[#181322]">
            {cartCount}
          </strong>
          <span className="mt-0.5 block truncate text-[11px] text-[#6e677a]">
            {cartCount > 0 ? `Subtotal ${formatPrice(cartSubtotal)}` : 'Siap ditambahkan'}
          </span>
        </button>
      </section>

      {/* Dashboard Navigation Tabs */}
      <div
        aria-label="Menu dashboard user"
        className="no-scrollbar flex items-center gap-2 overflow-x-auto border-b border-[#efeaf5] pb-3"
        role="tablist"
      >
        {DASHBOARD_TABS.map((tab) => {
          const isActive = activeDashboardTab === tab.id
          return (
            <button
              aria-selected={isActive}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-colors sm:text-sm ${
                isActive
                  ? 'bg-[#633e9e] text-white shadow-sm'
                  : 'bg-[#f4effa] text-[#5c5568] hover:bg-[#eae0f6] hover:text-[#181322]'
              }`}
              key={tab.id}
              onClick={() => setActiveDashboardTab(tab.id)}
              role="tab"
              type="button"
            >
              <Icon name={tab.icon} size={15} />
              <span>{tab.label}</span>
              {tab.id === 'orders' && totalOrdersCount > 0 && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums ${
                    isActive ? 'bg-white/20 text-white' : 'bg-white text-[#633e9e]'
                  }`}
                >
                  {totalOrdersCount}
                </span>
              )}
              {tab.id === 'wishlist' && wishlistedProducts.length > 0 && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums ${
                    isActive ? 'bg-white/20 text-white' : 'bg-white text-[#633e9e]'
                  }`}
                >
                  {wishlistedProducts.length}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Tab Content: Ringkasan */}
      {activeDashboardTab === 'overview' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.25fr_0.95fr]">
          {/* Recent Orders */}
          <section className="rounded-2xl border border-[#efeaf5] bg-[#fcfbfe] p-4 sm:p-5">
            <div className="flex items-center justify-between border-b border-[#efeaf5] pb-3">
              <div>
                <h2 className="text-sm font-extrabold tracking-wider text-[#181322] uppercase">
                  Pesanan Terbaru
                </h2>
                <p className="mt-0.5 text-xs text-[#6e677a]">
                  Ketuk pesanan untuk melihat rincian parfum & alamat
                </p>
              </div>
              <button
                className="text-xs font-bold text-[#633e9e] uppercase hover:underline"
                onClick={() => setActiveDashboardTab('orders')}
                type="button"
              >
                Lihat Semua
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {isOrdersLoading ? (
                [0, 1].map((item) => (
                  <div
                    className="h-24 animate-pulse rounded-2xl border border-[#efeaf5] bg-white"
                    key={item}
                  />
                ))
              ) : ordersError ? (
                <div className="rounded-2xl border border-[#efeaf5] bg-white p-5 text-center text-xs text-[#6e677a]">
                  <p>{ordersError}</p>
                  <button
                    className="mt-3 rounded-full bg-[#6b43a8] px-4 py-2 text-xs font-bold text-white"
                    onClick={() => setReloadOrdersKey((k) => k + 1)}
                    type="button"
                  >
                    Muat Ulang
                  </button>
                </div>
              ) : orders.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#dfd3ef] bg-white px-5 py-8 text-center">
                  <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#f3edf9] text-[#633e9e]">
                    <Icon name="bag" size={19} />
                  </span>
                  <p className="mt-3 text-sm font-bold text-[#181322]">
                    Belum ada pesanan
                  </p>
                  <p className="mt-1 text-xs text-[#6e677a]">
                    Mulai belanja dan pesanan Anda akan tampil otomatis di sini.
                  </p>
                </div>
              ) : (
                orders.slice(0, 3).map((order) => (
                  <OrderCard
                    isExpanded={expandedOrderId === order.id}
                    key={order.id}
                    onToggle={() =>
                      setExpandedOrderId((prev) =>
                        prev === order.id ? null : order.id,
                      )
                    }
                    order={order}
                  />
                ))
              )}
            </div>
          </section>

          {/* Right Column: Account Info & Wishlist Preview */}
          <div className="space-y-6">
            <section className="rounded-2xl border border-[#efeaf5] bg-[#fcfbfe] p-4 sm:p-5">
              <div className="flex items-center justify-between border-b border-[#efeaf5] pb-3">
                <h2 className="text-sm font-extrabold tracking-wider text-[#181322] uppercase">
                  Info Akun
                </h2>
                <button
                  className="text-xs font-bold text-[#633e9e] uppercase hover:underline"
                  onClick={() => setActiveDashboardTab('account')}
                  type="button"
                >
                  Detail
                </button>
              </div>
              <dl className="mt-4 space-y-2.5 text-xs">
                <div className="flex items-center justify-between rounded-xl bg-white px-3.5 py-2.5">
                  <dt className="text-[#6e677a]">Nama</dt>
                  <dd className="font-bold text-[#181322]">{user.name}</dd>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-white px-3.5 py-2.5">
                  <dt className="text-[#6e677a]">Email</dt>
                  <dd className="truncate pl-4 font-bold text-[#181322]">
                    {user.email}
                  </dd>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-white px-3.5 py-2.5">
                  <dt className="text-[#6e677a]">Preferensi Aroma</dt>
                  <dd className="font-bold text-[#633e9e]">
                    {GENDER_PREFERENCE_LABELS[user.gender_preference] || 'Semua Aroma'}
                  </dd>
                </div>
              </dl>
            </section>

            <section className="rounded-2xl border border-[#efeaf5] bg-[#fcfbfe] p-4 sm:p-5">
              <div className="flex items-center justify-between border-b border-[#efeaf5] pb-3">
                <h2 className="text-sm font-extrabold tracking-wider text-[#181322] uppercase">
                  Favorit Anda
                </h2>
                <button
                  className="text-xs font-bold text-[#633e9e] uppercase hover:underline"
                  onClick={() => setActiveDashboardTab('wishlist')}
                  type="button"
                >
                  Lihat Semua
                </button>
              </div>

              {wishlistedProducts.length === 0 ? (
                <p className="mt-4 text-xs text-[#6e677a]">
                  Belum ada parfum favorit yang disimpan.
                </p>
              ) : (
                <div className="mt-4 grid grid-cols-2 gap-3">
                  {wishlistedProducts.slice(0, 2).map((product) => (
                    <ProductCard
                      isCompared={compareIds.includes(product.id)}
                      isWishlisted
                      key={product.id}
                      onOpen={onProductOpen}
                      onToggleCompare={onToggleCompare}
                      onToggleWishlist={onToggleWishlist}
                      product={product}
                    />
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      )}

      {/* Tab Content: Pesanan */}
      {activeDashboardTab === 'orders' && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
              {[
                { id: 'all', label: 'Semua' },
                { id: 'pending', label: 'Menunggu' },
                { id: 'paid', label: 'Dibayar' },
                { id: 'shipped', label: 'Dikirim' },
                { id: 'completed', label: 'Selesai' },
                { id: 'cancelled', label: 'Dibatalkan' },
              ].map((chip) => (
                <button
                  key={chip.id}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    statusFilter === chip.id
                      ? 'bg-[#181322] text-white'
                      : 'bg-[#f4effa] text-[#5e566b] hover:bg-[#eae0f6]'
                  }`}
                  onClick={() => setStatusFilter(chip.id)}
                  type="button"
                >
                  {chip.label}
                </button>
              ))}
            </div>

            <button
              className="text-xs font-bold text-[#633e9e] hover:underline"
              onClick={() => setReloadOrdersKey((k) => k + 1)}
              type="button"
            >
              Segarkan Pesanan
            </button>
          </div>

          {isOrdersLoading ? (
            <div className="space-y-3">
              {[0, 1, 2].map((item) => (
                <div
                  className="h-24 animate-pulse rounded-2xl border border-[#efeaf5] bg-[#faf8fd]"
                  key={item}
                />
              ))}
            </div>
          ) : ordersError ? (
            <div className="rounded-2xl border border-[#efeaf5] bg-[#fcfbfe] p-6 text-center text-xs text-[#6e677a]">
              <p>Riwayat pesanan belum dapat dimuat: {ordersError}</p>
              <button
                className="mt-4 rounded-full bg-[#6b43a8] px-5 py-2 text-xs font-bold text-white"
                onClick={() => setReloadOrdersKey((k) => k + 1)}
                type="button"
              >
                Coba Lagi
              </button>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#dfd3ef] bg-[#fcfbfe] px-6 py-12 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#f3edf9] text-[#633e9e]">
                <Icon name="package" size={22} />
              </span>
              <h3 className="mt-3 text-base font-bold text-[#181322]">
                {statusFilter === 'all'
                  ? 'Belum ada pesanan'
                  : `Tidak ada pesanan berstatus ${ORDER_STATUS_LABELS[statusFilter]}`}
              </h3>
              <p className="mt-1 text-xs text-[#6e677a]">
                {statusFilter === 'all'
                  ? 'Pesanan Anda akan muncul di sini setelah melakukan checkout.'
                  : 'Coba pilih status filter lainnya.'}
              </p>
              {statusFilter !== 'all' ? (
                <button
                  className="mt-5 rounded-full bg-[#6b43a8] px-5 py-2.5 text-xs font-bold tracking-wider text-white uppercase"
                  onClick={() => setStatusFilter('all')}
                  type="button"
                >
                  Tampilkan Semua
                </button>
              ) : (
                <button
                  className="mt-5 rounded-full bg-[#6b43a8] px-5 py-2.5 text-xs font-bold tracking-wider text-white uppercase"
                  onClick={onBack}
                  type="button"
                >
                  Belanja Sekarang
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredOrders.map((order) => (
                <OrderCard
                  isExpanded={expandedOrderId === order.id}
                  key={order.id}
                  onToggle={() =>
                    setExpandedOrderId((prev) =>
                      prev === order.id ? null : order.id,
                    )
                  }
                  order={order}
                />
              ))}
            </div>
          )}

          {ordersMeta.last_page > 1 && (
            <div className="flex items-center justify-between border-t border-[#efeaf5] pt-4 text-xs">
              <button
                className="rounded-full border border-[#e3d7f3] bg-white px-4 py-2 font-bold text-[#181322] disabled:opacity-40"
                disabled={ordersMeta.current_page <= 1 || isOrdersLoading}
                onClick={() => setOrderPage((p) => Math.max(1, p - 1))}
                type="button"
              >
                Sebelumnya
              </button>
              <span className="font-semibold text-[#6e677a]">
                Halaman {ordersMeta.current_page} dari {ordersMeta.last_page}
              </span>
              <button
                className="rounded-full border border-[#e3d7f3] bg-white px-4 py-2 font-bold text-[#181322] disabled:opacity-40"
                disabled={
                  ordersMeta.current_page >= ordersMeta.last_page || isOrdersLoading
                }
                onClick={() =>
                  setOrderPage((p) => Math.min(ordersMeta.last_page, p + 1))
                }
                type="button"
              >
                Berikutnya
              </button>
            </div>
          )}
        </section>
      )}

      {/* Tab Content: Favorit */}
      {activeDashboardTab === 'wishlist' && (
        <section className="space-y-4">
          {wishlistedProducts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#dfd3ef] bg-[#fcfbfe] px-6 py-12 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#f3edf9] text-[#633e9e]">
                <Icon name="heart" size={20} />
              </span>
              <h3 className="mt-3 text-base font-bold text-[#181322]">
                Daftar favorit masih kosong
              </h3>
              <p className="mt-1 text-xs text-[#6e677a]">
                Ketuk ikon hati pada parfum di katalog untuk menyimpannya di sini.
              </p>
              <button
                className="mt-5 rounded-full bg-[#6b43a8] px-5 py-2.5 text-xs font-bold tracking-wider text-white uppercase"
                onClick={onBack}
                type="button"
              >
                Jelajahi Katalog
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
              {wishlistedProducts.map((product) => (
                <ProductCard
                  isCompared={compareIds.includes(product.id)}
                  isWishlisted
                  key={product.id}
                  onOpen={onProductOpen}
                  onToggleCompare={onToggleCompare}
                  onToggleWishlist={onToggleWishlist}
                  product={product}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Tab Content: Data Akun */}
      {activeDashboardTab === 'account' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-[#efeaf5] bg-[#fcfbfe] p-5">
            <h2 className="border-b border-[#efeaf5] pb-3 text-sm font-extrabold tracking-wider text-[#181322] uppercase">
              Identitas Pengguna
            </h2>
            <dl className="mt-4 space-y-3 text-xs sm:text-sm">
              {[
                { label: 'ID Akun', value: `#${user.id}` },
                { label: 'Nama Lengkap', value: user.name },
                { label: 'Alamat Email', value: user.email },
                {
                  label: 'Peran Akun',
                  value: isAdmin ? 'Administrator' : 'Pelanggan (User)',
                },
                {
                  label: 'Preferensi Aroma',
                  value:
                    GENDER_PREFERENCE_LABELS[user.gender_preference] ||
                    'Semua Aroma',
                },
                {
                  label: 'Bergabung Sejak',
                  value: formatMemberDate(user.created_at),
                },
              ].map((row) => (
                <div
                  className="flex items-center justify-between gap-4 rounded-xl border border-[#efeaf5] bg-white px-4 py-3"
                  key={row.label}
                >
                  <dt className="text-[#6e677a]">{row.label}</dt>
                  <dd className="text-right font-bold text-[#181322]">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-6 border-t border-[#efeaf5] pt-4">
              <h3 className="text-xs font-extrabold tracking-wider text-[#181322] uppercase">
                Alamat Pengiriman Tersimpan ({savedAddresses.length})
              </h3>
              {savedAddresses.length === 0 ? (
                <p className="mt-2 text-xs text-[#6e677a]">
                  Belum ada alamat tersimpan. Alamat akan tersimpan otomatis saat Anda melakukan checkout.
                </p>
              ) : (
                <div className="mt-3 space-y-2.5">
                  {savedAddresses.map((address) => (
                    <div
                      className="flex items-start justify-between gap-3 rounded-xl border border-[#efeaf5] bg-white p-3 text-xs"
                      key={address.id}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="rounded-full bg-[#f4effa] px-2 py-0.5 text-[10px] font-bold text-[#633e9e] uppercase">
                            {address.label || 'Rumah'}
                          </span>
                          <strong className="truncate text-[#181322]">
                            {address.recipientName} ({address.phone})
                          </strong>
                        </div>
                        <p className="mt-1 text-[11px] leading-relaxed text-[#6e677a]">
                          {[address.streetAddress, address.city, address.postalCode]
                            .filter(Boolean)
                            .join(', ')}
                        </p>
                      </div>
                      <button
                        aria-label={`Hapus alamat ${address.label}`}
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#8c839b] hover:bg-[#fdf2f4] hover:text-[#c93b55]"
                        onClick={() =>
                          setSavedAddresses(
                            deleteSavedAddress(user.id, address.id),
                          )
                        }
                        type="button"
                      >
                        <Icon name="trash" size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          <section className="flex flex-col justify-between rounded-2xl border border-[#efeaf5] bg-[#fcfbfe] p-5">
            <div>
              <h2 className="border-b border-[#efeaf5] pb-3 text-sm font-extrabold tracking-wider text-[#181322] uppercase">
                Ringkasan Keranjang & Sesi
              </h2>

              {cart.length === 0 ? (
                <p className="mt-4 text-xs text-[#6e677a]">
                  Keranjang belanja Anda saat ini masih kosong.
                </p>
              ) : (
                <div className="mt-4 space-y-2.5">
                  {cart.slice(0, 3).map(({ cartItemId, product, quantity }) => (
                    <div
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#efeaf5] bg-white px-3.5 py-2.5 text-xs"
                      key={cartItemId}
                    >
                      <span className="truncate font-bold text-[#181322]">
                        {product?.name} × {quantity}
                      </span>
                      <strong className="shrink-0 font-extrabold text-[#633e9e]">
                        {formatPrice(Number(product?.price || 0) * quantity)}
                      </strong>
                    </div>
                  ))}
                  <div className="flex items-center justify-between pt-2 text-xs">
                    <span className="text-[#6e677a]">Subtotal Keranjang</span>
                    <strong className="text-sm font-extrabold text-[#181322]">
                      {formatPrice(cartSubtotal)}
                    </strong>
                  </div>
                </div>
              )}

              <button
                className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-[#6b43a8] px-5 text-xs font-bold tracking-wider text-white uppercase transition-colors hover:bg-[#57348f]"
                onClick={onOpenCart}
                type="button"
              >
                <Icon name="cart" size={16} />
                <span>Buka Keranjang ({cartCount})</span>
              </button>
            </div>

            <button
              className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-[#f1c4cd] bg-[#fdf2f4] px-6 text-xs font-bold tracking-wider text-[#c93b55] uppercase transition-colors hover:bg-[#fbe3e8] disabled:opacity-60"
              disabled={isLoggingOut}
              onClick={handleLogoutClick}
              type="button"
            >
              <Icon name="logout" size={17} />
              <span>{isLoggingOut ? 'Mengakhiri Sesi…' : 'Keluar dari Akun'}</span>
            </button>
          </section>
        </div>
      )}
    </div>
  )
}
