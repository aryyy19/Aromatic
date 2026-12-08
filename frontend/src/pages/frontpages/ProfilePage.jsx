import { useAuth } from '../../utils/AuthContext'
import { useNavigate } from 'react-router-dom'
import { useEffect, useMemo, useRef, useState } from 'react'
import Icon from '../../components/shared/Icon'
import { useOrders } from '../../utils/OrderContext'
import AccountSettings from '../../components/user/AccountSettings'
import {
  deleteSavedAddress,
  getSavedAddresses,
} from '../../utils/shippingStorage'
import useDocumentSeo from '../../utils/useDocumentSeo'

import OrderCard from '../../components/user/OrderCard'
import { ORDER_STATUS_LABELS, formatMemberDate } from '../../utils/orderDisplay'

const GENDER_PREFERENCE_LABELS = {
  male: 'Parfum Pria',
  female: 'Parfum Wanita',
  all: 'Semua Aroma',
}

const ORDER_FILTER_OPTIONS = [
  ['all', 'Semua status'],
  ...Object.entries(ORDER_STATUS_LABELS),
]


// Fungsi getUserInitials menangani satu langkah pada fitur terkait.
function getUserInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'PS'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

export default function ProfilePage() {
  const { user, token, isCheckingAuth, logout: onLogout } = useAuth()
  const navigate = useNavigate()
  const onBack = () => navigate('/')
  const onLogin = () => navigate('/login')
  const onOpenAdmin = () => navigate('/admin')
  const orderApi = useOrders()
  const isAdmin = user?.role === 'admin'
  const [statusFilter, setStatusFilter] = useState('all')
  const [isStatusFilterOpen, setIsStatusFilterOpen] = useState(false)
  const statusFilterRef = useRef(null)
  const statusFilterButtonRef = useRef(null)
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
        ? `Akun ${user.name} | Aromatic`
        : 'Akun Saya | Aromatic',
    description: isAdmin
      ? 'Profil akun administrator Aromatic dengan akses ke panel pengelolaan toko.'
      : 'Lihat pesanan dan informasi akun Aromatic Anda.',
  })

  useEffect(() => {
    if (!token || isAdmin) return undefined

    const controller = new AbortController()

    Promise.resolve().then(async () => {
      if (controller.signal.aborted) return
      setIsOrdersLoading(true)
      setOrdersError('')

      try {
        const payload = await orderApi.getUserOrders(token, orderPage, controller.signal)
        if (!controller.signal.aborted) {
          const list = Array.isArray(payload.data) ? payload.data : []
          setOrders(list)
          setOrdersMeta({
            current_page: payload.meta?.current_page ?? orderPage,
            last_page: payload.meta?.last_page ?? 1,
            total: payload.meta?.total ?? list.length,
          })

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
  }, [isAdmin, orderApi, orderPage, reloadOrdersKey, token])

  const filteredOrders = useMemo(() => {
    if (statusFilter === 'all') return orders
    return orders.filter((order) => order.status === statusFilter)
  }, [orders, statusFilter])

  useEffect(() => {
    if (!isStatusFilterOpen) return undefined
    const closeOnOutside = (event) => {
      if (!statusFilterRef.current?.contains(event.target)) setIsStatusFilterOpen(false)
    }
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') {
        setIsStatusFilterOpen(false)
        statusFilterButtonRef.current?.focus()
      }
    }
    document.addEventListener('pointerdown', closeOnOutside)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutside)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [isStatusFilterOpen])

  // Fungsi handleLogoutClick menangani satu langkah pada fitur terkait.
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
        <h1 className="mt-4 text-lg font-semibold text-[#181322]">
          Masuk ke akun Anda
        </h1>
        <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#6e677a] sm:text-sm">
          Masuk untuk melihat pesanan dan informasi akun Anda.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            className="rounded-full bg-[#6b43a8] px-6 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#57348f]"
            onClick={onLogin}
            type="button"
          >
            Masuk / Daftar
          </button>
          <button
            className="rounded-full border border-[#e3d7f3] bg-white px-5 py-2.5 text-xs font-bold text-[#181322] transition-colors hover:bg-[#f4effa]"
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
      <div className="mx-auto max-w-3xl space-y-6">
        <header className="flex items-center justify-between gap-4">
          <h1 className="text-2xl font-semibold text-[#181322]">Profil Admin</h1>
          <button
            type="button"
            disabled={isLoggingOut}
            onClick={handleLogoutClick}
            className="shrink-0 rounded-lg border border-[#e9e4ee] px-4 py-2 text-sm text-[#6e677a] transition-colors hover:border-[#c93b55] hover:text-[#c93b55] disabled:opacity-50"
          >
            {isLoggingOut ? 'Keluar...' : 'Keluar'}
          </button>
        </header>

        <section aria-label="Informasi profil admin" className="rounded-2xl border border-[#e9e4ee] bg-white p-5 sm:p-6">
          <div className="flex items-center gap-4">
            <div aria-hidden="true" className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#f3edf9] text-lg font-semibold text-[#633e9e]">
              {initials}
            </div>
            <div className="min-w-0">
              <h2 className="break-words text-lg font-medium text-[#181322]">{user.name}</h2>
              <p className="mt-1 break-all text-sm text-[#6e677a]">{user.email}</p>
            </div>
          </div>
          <dl className="mt-6 divide-y divide-[#e9e4ee] border-t border-[#e9e4ee] text-sm">
            <div className="flex flex-wrap justify-between gap-2 py-4">
              <dt className="text-[#6e677a]">Peran</dt>
              <dd className="font-medium text-[#181322]">Administrator</dd>
            </div>
            <div className="flex flex-wrap justify-between gap-2 pt-4">
              <dt className="text-[#6e677a]">Terdaftar sejak</dt>
              <dd className="text-[#181322]">{formatMemberDate(user.created_at)}</dd>
            </div>
          </dl>
          <div className="mt-5 border-t border-[#e9e4ee] pt-5"><AccountSettings /></div>
        </section>

        <div className="flex flex-col gap-3 sm:flex-row">
          <button type="button" onClick={onOpenAdmin} className="min-h-11 rounded-xl bg-[#633e9e] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#4e2d83]">
            Buka Panel Admin
          </button>
          <button type="button" onClick={onBack} className="min-h-11 rounded-xl border border-[#e9e4ee] bg-white px-5 py-3 text-sm text-[#6e677a] transition-colors hover:bg-[#faf7fd]">
            Lihat toko
          </button>
        </div>
      </div>
    )
  }
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#181322]">Profil Saya</h1>
        </div>
        <button type="button" disabled={isLoggingOut} onClick={handleLogoutClick} className="shrink-0 rounded-lg border border-[#e9e4ee] px-4 py-2 text-sm text-[#6e677a] hover:border-[#c93b55] hover:text-[#c93b55] disabled:opacity-50">{isLoggingOut ? 'Keluar...' : 'Keluar'}</button>
      </header>

      <section aria-label="Informasi akun" className="rounded-2xl border border-[#e9e4ee] bg-white p-5 sm:p-6">
      <div className="flex min-w-0 items-center gap-3">
        <div aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#f3edf9] text-sm font-semibold text-[#633e9e]">{initials}</div>
        <div className="min-w-0">
          <p className="break-words text-base font-medium text-[#181322]">{user.name}</p>
          <p className="break-all text-sm text-[#6e677a]">{user.email}</p>
        </div>
      </div>
      <div className="mt-4"><AccountSettings /></div>

        <div className="mt-5 border-t border-[#e9e4ee] pt-2">

          <dl className="divide-y divide-[#e9e4ee] text-sm">
            {[
              { label: 'Preferensi parfum', value: GENDER_PREFERENCE_LABELS[user.gender_preference] || 'Semua Aroma' },
              { label: 'Bergabung sejak', value: formatMemberDate(user.created_at) },
            ].map((row) => (
              <div key={row.label} className="grid gap-1 py-4 sm:grid-cols-[180px_1fr] sm:gap-4">
                <dt className="text-[#6e677a]">{row.label}</dt>
                <dd className="break-words font-medium text-[#181322]">{row.value}</dd>
              </div>
            ))}
          </dl>
          {savedAddresses.length > 0 && (
            <details className="rounded-xl border border-[#e9e4ee] p-4">
              <summary className="cursor-pointer text-sm font-medium text-[#181322]">Alamat tersimpan</summary>
              <div className="mt-4 divide-y divide-[#e9e4ee]">
                {savedAddresses.map((address) => (
                  <div key={address.id} className="flex items-start justify-between gap-4 py-3 text-sm">
                    <div className="min-w-0">
                      <p className="font-medium text-[#181322]">{address.label || 'Rumah'}</p>
                      <p className="mt-1 break-words text-[#6e677a]">{address.recipientName} {address.phone}</p>
                      <p className="mt-1 break-words text-[#6e677a]">{[address.streetAddress, address.city, address.postalCode].filter(Boolean).join(', ')}</p>
                    </div>
                    <button type="button" aria-label={'Hapus alamat ' + (address.label || 'Rumah')} onClick={() => setSavedAddresses(deleteSavedAddress(user.id, address.id))} className="rounded px-2 py-1 text-xs text-[#6e677a] hover:text-[#c93b55]">Hapus</button>
                  </div>
                ))}
              </div>
            </details>

          )}
        </div>
      </section>
      {/* Tab Content: Pesanan */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-[#181322]">Pesanan Saya</h2>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 text-sm text-[#6e677a]">
              <span id="order-status-label">Status</span>
              <div className="relative" ref={statusFilterRef}>
                <button
                  type="button"
                  ref={statusFilterButtonRef}
                  aria-labelledby="order-status-label order-status-value"
                  aria-expanded={isStatusFilterOpen}
                  aria-controls="order-status-options"
                  onClick={() => setIsStatusFilterOpen((open) => !open)}
                  className="flex h-10 min-w-36 items-center justify-between gap-3 rounded-lg border border-[#e9e4ee] bg-white px-3 text-sm text-[#181322] focus:border-[#633e9e] focus:outline-none focus:ring-2 focus:ring-[#633e9e]"
                >
                  <span id="order-status-value">{ORDER_FILTER_OPTIONS.find(([value]) => value === statusFilter)?.[1]}</span>
                  <span aria-hidden="true">⌄</span>
                </button>
                {isStatusFilterOpen && (
                  <div id="order-status-options" className="absolute left-0 top-full z-30 mt-1 min-w-44 overflow-hidden rounded-lg border border-[#e9e4ee] bg-white py-1 shadow-lg">
                    {ORDER_FILTER_OPTIONS.map(([value, label]) => (
                      <button key={value} type="button" aria-current={statusFilter === value ? 'true' : undefined} onClick={() => { setStatusFilter(value); setIsStatusFilterOpen(false); statusFilterButtonRef.current?.focus() }} className="block w-full px-3 py-2 text-left text-sm text-[#181322] hover:bg-[#f3edf9] focus:bg-[#f3edf9] focus:outline-none">
                        {label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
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
                  className="mt-5 rounded-full bg-[#6b43a8] px-5 py-2.5 text-xs font-bold text-white"
                  onClick={() => setStatusFilter('all')}
                  type="button"
                >
                  Tampilkan Semua
                </button>
              ) : (
                <button
                  className="mt-5 rounded-full bg-[#6b43a8] px-5 py-2.5 text-xs font-bold text-white"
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
                  onOrderChange={(updated) => setOrders((current) => current.map((item) => item.id === updated.id ? updated : item))}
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



    </div>
  )
}
