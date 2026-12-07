import { useEffect, useState } from 'react'
import Icon from '../admin/AdminIcon'
import { useOrders } from '../../utils/OrderContext'
import formatPrice from './formatPrice'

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

// Fungsi getUserInitials menangani satu langkah pada fitur terkait.
function getUserInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'PS'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

// Fungsi formatMemberDate menangani satu langkah pada fitur terkait.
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

export default function ProfileSidebar({
  cartCount,
  onClose,
  onLogout,
  onOpenAdmin,
  onOpenCart,
  onOpenWishlist,
  token,
  user,
  wishlistCount,
}) {
  const orderApi = useOrders()
  const isAdmin = user?.role === 'admin'
  const [orders, setOrders] = useState([])
  const [isOrdersLoading, setIsOrdersLoading] = useState(Boolean(token) && !isAdmin)
  const [ordersError, setOrdersError] = useState('')
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  useEffect(() => {
    // Fungsi handleKeyDown menangani satu langkah pada fitur terkait.
function handleKeyDown(event) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  useEffect(() => {
    if (!token || isAdmin) return undefined

    const controller = new AbortController()

    Promise.resolve().then(async () => {
      if (controller.signal.aborted) return
      setIsOrdersLoading(true)
      setOrdersError('')

      try {
        const payload = await orderApi.getUserOrders(token, controller.signal)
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
  }, [isAdmin, orderApi, token])

  // Fungsi handleLogoutClick menangani satu langkah pada fitur terkait.
async function handleLogoutClick() {
    setIsLoggingOut(true)
    try {
      await onLogout()
      onClose()
    } finally {
      setIsLoggingOut(false)
    }
  }

  const initials = getUserInitials(user?.name)

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#181322]/45 backdrop-blur-xs"
      onClick={onClose}
      role="presentation"
    >
      <aside
        aria-labelledby="profile-sidebar-title"
        aria-modal="true"
        className="flex h-full w-full max-w-md flex-col bg-white p-5 shadow-[-12px_0_40px_rgba(24,19,34,0.16)] sm:p-7"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
      >
        <header className="flex items-center justify-between border-b border-[#efeaf5] pb-4">
          <div>
            <h2
              className="text-lg font-extrabold tracking-tight text-[#181322] uppercase"
              id="profile-sidebar-title"
            >
              Profil
            </h2>
            <p className="mt-0.5 text-xs text-[#6e677a]">
              {isAdmin ? 'Akun Administrator' : 'Akun Pelanggan'}
            </p>
          </div>
          <button
            aria-label="Tutup sidebar profil"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f4effa] text-[#181322] transition-colors hover:bg-[#e8ddf6]"
            onClick={onClose}
            type="button"
          >
            <Icon name="close" size={18} />
          </button>
        </header>

        <div className="flex-1 space-y-5 overflow-y-auto py-5 pr-0.5">
          {/* User Identity Card */}
          <section className="rounded-2xl border border-[#ece3f6] bg-gradient-to-br from-[#faf8fd] to-[#f3edf9] p-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#633e9e] text-lg font-extrabold text-white shadow-sm">
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="truncate text-base font-extrabold text-[#181322]">
                    {user?.name}
                  </h3>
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

            <dl className="mt-4 grid grid-cols-2 gap-2.5 border-t border-[#e7ddf3] pt-3 text-xs">
              <div className="rounded-xl bg-white/80 px-3 py-2">
                <dt className="text-[10px] font-bold tracking-wider text-[#8c839b] uppercase">
                  Peran Akun
                </dt>
                <dd className="mt-0.5 font-bold text-[#181322]">
                  {isAdmin ? 'Administrator' : 'Pelanggan'}
                </dd>
              </div>
              <div className="rounded-xl bg-white/80 px-3 py-2">
                <dt className="text-[10px] font-bold tracking-wider text-[#8c839b] uppercase">
                  Bergabung
                </dt>
                <dd className="mt-0.5 font-bold text-[#181322]">
                  {formatMemberDate(user?.created_at)}
                </dd>
              </div>
            </dl>
          </section>

          {isAdmin ? (
            <>
              {/* Admin Panel Shortcut */}
              <button
                className="flex w-full items-center justify-between rounded-2xl bg-[#181322] px-4 py-3.5 text-left text-white shadow-sm transition-colors hover:bg-[#2a213b]"
                onClick={() => {
                  onClose()
                  onOpenAdmin()
                }}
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

              <section className="rounded-2xl border border-[#efeaf5] bg-[#fcfbfe] p-4">
                <h3 className="text-xs font-extrabold tracking-wider text-[#181322] uppercase">
                  Mode Administrator
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#6e677a]">
                  Akun admin digunakan untuk mengelola katalog, galeri produk, kategori, dan pesanan pelanggan melalui Panel Admin.
                </p>
              </section>
            </>
          ) : (
            <>
              {/* Quick Store Actions (Customer Only) */}
              <section className="grid grid-cols-2 gap-2.5">
                <button
                  className="flex items-center gap-3 rounded-2xl border border-[#efeaf5] bg-[#fcfbfe] p-3.5 text-left transition-colors hover:border-[#d5c5eb] hover:bg-[#f7f3fc]"
                  onClick={() => {
                    onClose()
                    onOpenWishlist()
                  }}
                  type="button"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f3edf9] text-[#633e9e]">
                    <Icon name="heart" size={17} />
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
                  onClick={() => {
                    onClose()
                    onOpenCart()
                  }}
                  type="button"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f3edf9] text-[#633e9e]">
                    <Icon name="cart" size={17} />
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

              {/* Order History (Customer Only) */}
              <section>
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-extrabold tracking-wider text-[#181322] uppercase">
                    Riwayat Pesanan
                  </h3>
                  {orders.length > 0 && (
                    <span className="text-[11px] font-semibold text-[#633e9e]">
                      {orders.length} pesanan
                    </span>
                  )}
                </div>

                <div className="mt-3">
                  {isOrdersLoading ? (
                    <div className="space-y-2.5">
                      {[0, 1].map((item) => (
                        <div
                          className="h-16 animate-pulse rounded-2xl border border-[#efeaf5] bg-[#faf8fd]"
                          key={item}
                        />
                      ))}
                    </div>
                  ) : ordersError ? (
                    <div className="rounded-2xl border border-[#efeaf5] bg-[#fcfbfe] p-4 text-xs leading-relaxed text-[#6e677a]">
                      Riwayat pesanan belum dapat dimuat saat ini.
                    </div>
                  ) : orders.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-[#dfd3ef] bg-[#fcfbfe] px-4 py-6 text-center">
                      <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[#f3edf9] text-[#633e9e]">
                        <Icon name="bag" size={18} />
                      </span>
                      <p className="mt-2.5 text-xs font-bold text-[#181322]">
                        Belum ada pesanan
                      </p>
                      <p className="mt-1 text-[11px] text-[#6e677a]">
                        Pesanan Anda akan muncul di sini setelah checkout.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {orders.slice(0, 5).map((order) => (
                        <article
                          className="rounded-2xl border border-[#efeaf5] bg-white p-3.5"
                          key={order.id}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#181322]">
                              {order.order_number}
                            </span>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                                ORDER_STATUS_STYLES[order.status] ||
                                'bg-[#f3edf9] text-[#633e9e]'
                              }`}
                            >
                              {ORDER_STATUS_LABELS[order.status] || order.status}
                            </span>
                          </div>
                          <div className="mt-2 flex items-center justify-between text-xs text-[#6e677a]">
                            <span>{formatMemberDate(order.created_at)}</span>
                            <strong className="font-extrabold text-[#633e9e]">
                              {formatPrice(order.total_price)}
                            </strong>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            </>
          )}
        </div>

        <footer className="border-t border-[#efeaf5] pt-4">
          <button
            className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-[#f1c4cd] bg-[#fdf2f4] px-6 text-xs font-bold tracking-wider text-[#c93b55] uppercase transition-colors hover:bg-[#fbe3e8] disabled:opacity-60"
            disabled={isLoggingOut}
            onClick={handleLogoutClick}
            type="button"
          >
            <Icon name="logout" size={17} />
            <span>{isLoggingOut ? 'Mengakhiri Sesi…' : 'Keluar'}</span>
          </button>
        </footer>
      </aside>
    </div>
  )
}
