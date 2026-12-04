import { useEffect, useState } from 'react'
import Icon from '../../components/common/Icon'
import { getUserOrders } from '../../api/authApi'
import formatPrice from '../../components/common/formatPrice'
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

function getUserInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'PS'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

function formatMemberDate(value) {
  if (!value) return 'Baru bergabung'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Aktif'
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export default function ProfilePage({
  cartCount,
  isCheckingAuth,
  onBack,
  onLogin,
  onLogout,
  onOpenAdmin,
  onOpenCart,
  onOpenWishlist,
  token,
  user,
  wishlistCount,
}) {
  const [orders, setOrders] = useState([])
  const [isOrdersLoading, setIsOrdersLoading] = useState(Boolean(token))
  const [ordersError, setOrdersError] = useState('')
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  useDocumentSeo({
    title: user?.name ? `Profil ${user.name} | Aromatic` : 'Profil Akun | Aromatic',
    description: 'Kelola profil akun, pintasan favorit, keranjang, dan riwayat pesanan Anda di Aromatic.',
  })

  useEffect(() => {
    if (!token) return undefined

    const controller = new AbortController()

    Promise.resolve().then(async () => {
      if (controller.signal.aborted) return
      setIsOrdersLoading(true)
      setOrdersError('')

      try {
        const payload = await getUserOrders(token, controller.signal)
        if (!controller.signal.aborted) {
          setOrders(Array.isArray(payload.data) ? payload.data : [])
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
  }, [token])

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
          Masuk ke Akun Anda
        </h1>
        <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#6e677a] sm:text-sm">
          Silakan masuk terlebih dahulu untuk melihat informasi profil dan riwayat pesanan Anda.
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

  const isAdmin = user?.role === 'admin'
  const initials = getUserInitials(user?.name)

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
              PROFIL AKUN
            </h1>
            <p className="text-xs text-[#6e677a]">
              {isAdmin ? 'Akun Administrator' : 'Akun Pelanggan'}
            </p>
          </div>
        </div>
      </div>

      {/* Responsive 2-Column Profile Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[360px_1fr] lg:gap-8">
        {/* Left Column: User Card & Actions */}
        <div className="space-y-4">
          <section className="rounded-2xl border border-[#ece3f6] bg-gradient-to-br from-[#faf8fd] to-[#f3edf9] p-5">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#633e9e] text-xl font-extrabold text-white shadow-sm">
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate text-lg font-extrabold text-[#181322]">
                    {user?.name}
                  </h2>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase ${
                      isAdmin
                        ? 'bg-[#181322] text-white'
                        : 'bg-[#e7dcf5] text-[#633e9e]'
                    }`}
                  >
                    {isAdmin ? 'Admin' : 'Pelanggan'}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-[#6e677a]">
                  {user?.email}
                </p>
              </div>
            </div>

            <dl className="mt-5 grid grid-cols-2 gap-2.5 border-t border-[#e7ddf3] pt-4 text-xs">
              <div className="rounded-xl bg-white/85 px-3 py-2.5">
                <dt className="text-[10px] font-bold tracking-wider text-[#8c839b] uppercase">
                  Peran Akun
                </dt>
                <dd className="mt-0.5 font-bold text-[#181322]">
                  {isAdmin ? 'Administrator' : 'Pelanggan'}
                </dd>
              </div>
              <div className="rounded-xl bg-white/85 px-3 py-2.5">
                <dt className="text-[10px] font-bold tracking-wider text-[#8c839b] uppercase">
                  Bergabung
                </dt>
                <dd className="mt-0.5 font-bold text-[#181322]">
                  {formatMemberDate(user?.created_at)}
                </dd>
              </div>
            </dl>
          </section>

          {/* Admin Panel Shortcut */}
          {isAdmin && (
            <button
              className="flex w-full items-center justify-between rounded-2xl bg-[#181322] px-4 py-3.5 text-left text-white shadow-sm transition-colors hover:bg-[#2a213b]"
              onClick={onOpenAdmin}
              type="button"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 text-white">
                  <Icon name="shield" size={18} />
                </span>
                <div>
                  <span className="block text-sm font-bold">
                    Buka Panel Admin
                  </span>
                  <span className="block text-[11px] text-[#cfc6de]">
                    Kelola produk, kategori, dan pesanan
                  </span>
                </div>
              </div>
              <Icon name="chevronRight" size={18} />
            </button>
          )}

          {/* Quick Store Actions */}
          <section className="grid grid-cols-2 gap-3">
            <button
              className="flex items-center gap-3 rounded-2xl border border-[#efeaf5] bg-[#fcfbfe] p-3.5 text-left transition-colors hover:border-[#d5c5eb] hover:bg-[#f7f3fc]"
              onClick={onOpenWishlist}
              type="button"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f3edf9] text-[#633e9e]">
                <Icon name="heart" size={18} />
              </span>
              <div className="min-w-0">
                <span className="block text-xs font-bold text-[#181322]">
                  Favorit
                </span>
                <span className="block text-[11px] text-[#6e677a]">
                  {wishlistCount} tersimpan
                </span>
              </div>
            </button>

            <button
              className="flex items-center gap-3 rounded-2xl border border-[#efeaf5] bg-[#fcfbfe] p-3.5 text-left transition-colors hover:border-[#d5c5eb] hover:bg-[#f7f3fc]"
              onClick={onOpenCart}
              type="button"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f3edf9] text-[#633e9e]">
                <Icon name="cart" size={18} />
              </span>
              <div className="min-w-0">
                <span className="block text-xs font-bold text-[#181322]">
                  Keranjang
                </span>
                <span className="block text-[11px] text-[#6e677a]">
                  {cartCount} item
                </span>
              </div>
            </button>
          </section>

          <button
            className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-[#f1c4cd] bg-[#fdf2f4] px-6 text-xs font-bold tracking-wider text-[#c93b55] uppercase transition-colors hover:bg-[#fbe3e8] disabled:opacity-60"
            disabled={isLoggingOut}
            onClick={handleLogoutClick}
            type="button"
          >
            <Icon name="logout" size={17} />
            <span>{isLoggingOut ? 'Mengakhiri Sesi…' : 'Keluar dari Akun'}</span>
          </button>
        </div>

        {/* Right Column: Order History */}
        <section className="rounded-2xl border border-[#efeaf5] bg-[#fcfbfe] p-5">
          <div className="flex items-center justify-between border-b border-[#efeaf5] pb-3.5">
            <div>
              <h2 className="text-sm font-extrabold tracking-wider text-[#181322] uppercase">
                Riwayat Pesanan
              </h2>
              <p className="mt-0.5 text-xs text-[#6e677a]">
                Daftar transaksi parfum Anda
              </p>
            </div>
            {orders.length > 0 && (
              <span className="rounded-full bg-[#f3edf9] px-3 py-1 text-xs font-bold text-[#633e9e]">
                {orders.length} pesanan
              </span>
            )}
          </div>

          <div className="mt-4">
            {isOrdersLoading ? (
              <div className="space-y-3">
                {[0, 1, 2].map((item) => (
                  <div
                    className="h-20 animate-pulse rounded-2xl border border-[#efeaf5] bg-white"
                    key={item}
                  />
                ))}
              </div>
            ) : ordersError ? (
              <div className="rounded-2xl border border-[#efeaf5] bg-white p-5 text-xs leading-relaxed text-[#6e677a]">
                Riwayat pesanan belum dapat dimuat saat ini: {ordersError}
              </div>
            ) : orders.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#dfd3ef] bg-white px-5 py-10 text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#f3edf9] text-[#633e9e]">
                  <Icon name="bag" size={20} />
                </span>
                <p className="mt-3 text-sm font-bold text-[#181322]">
                  Belum ada pesanan
                </p>
                <p className="mt-1 text-xs text-[#6e677a]">
                  Pesanan Anda akan muncul di sini setelah melakukan checkout.
                </p>
                <button
                  className="mt-5 rounded-full bg-[#6b43a8] px-5 py-2.5 text-xs font-bold tracking-wider text-white uppercase transition-colors hover:bg-[#57348f]"
                  onClick={onBack}
                  type="button"
                >
                  Belanja Sekarang
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {orders.map((order) => (
                  <article
                    className="rounded-2xl border border-[#efeaf5] bg-white p-4 transition-colors hover:border-[#dfd2ef]"
                    key={order.id}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#181322]">
                        {order.order_number}
                      </span>
                      <span
                        className={`rounded-full px-3 py-0.5 text-[10px] font-bold uppercase ${
                          ORDER_STATUS_STYLES[order.status] ||
                          'bg-[#f3edf9] text-[#633e9e]'
                        }`}
                      >
                        {ORDER_STATUS_LABELS[order.status] || order.status}
                      </span>
                    </div>

                    {order.shipping_address && (
                      <p className="mt-2 truncate text-xs text-[#6e677a]">
                        Alamat: {order.shipping_address}
                      </p>
                    )}

                    <div className="mt-3 flex items-center justify-between border-t border-[#f5f0fa] pt-2.5 text-xs text-[#6e677a]">
                      <span>{formatMemberDate(order.created_at)}</span>
                      <strong className="text-sm font-extrabold text-[#633e9e]">
                        {formatPrice(order.total_price)}
                      </strong>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
