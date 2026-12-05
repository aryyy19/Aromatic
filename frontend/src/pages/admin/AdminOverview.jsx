import { useCallback, useEffect, useState } from 'react'
import Icon from '../../components/common/Icon'
import formatPrice from '../../components/common/formatPrice'
import { getAdminStats } from '../../api/adminApi'
import {
  AlertMessage,
  LoadingState,
  PageHeading,
  primaryButtonClass,
  secondaryButtonClass,
} from '../../components/admin/AdminShared'

function formatDate(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Tanggal tidak tersedia'

  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

const STATUS_META = [
  { key: 'pending', label: 'Menunggu', bar: 'bg-[#d99b26]', pill: 'bg-[#fff7e6] text-[#9a6700]' },
  { key: 'paid', label: 'Dibayar', bar: 'bg-[#2e74c0]', pill: 'bg-[#eef6ff] text-[#1d5fa7]' },
  { key: 'shipped', label: 'Dikirim', bar: 'bg-[#633e9e]', pill: 'bg-[#f3edf9] text-[#633e9e]' },
  { key: 'completed', label: 'Selesai', bar: 'bg-[#2a7d4a]', pill: 'bg-[#eefaf1] text-[#24663b]' },
  { key: 'cancelled', label: 'Dibatalkan', bar: 'bg-[#c93b55]', pill: 'bg-[#fdf2f4] text-[#b42c47]' },
]

export default function AdminOverview({
  onAddProduct,
  onNavigate,
  token,
}) {
  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [reloadKey, setReloadKey] = useState(0)

  const loadStats = useCallback(
    async (signal) => {
      try {
        const response = await getAdminStats(token, signal)
        if (!signal.aborted) {
          setStats(response.data)
        }
      } catch (requestError) {
        if (!signal.aborted && requestError.name !== 'AbortError') {
          setError(requestError.message)
        }
      } finally {
        if (!signal.aborted) {
          setIsLoading(false)
        }
      }
    },
    [token],
  )

  useEffect(() => {
    const controller = new AbortController()
    Promise.resolve().then(() => {
      if (!controller.signal.aborted) {
        return loadStats(controller.signal)
      }
    })
    return () => controller.abort()
  }, [loadStats, reloadKey])

  const maxDailyRevenue = Math.max(
    1,
    ...(stats?.daily_revenue || []).map((item) => Number(item.revenue) || 0),
  )

  return (
    <div className="space-y-6">
      <PageHeading
        action={
          <div className="flex flex-wrap gap-2">
            <button
              className={secondaryButtonClass}
              disabled={isLoading}
              onClick={() => {
                setIsLoading(true)
                setError('')
                setReloadKey((k) => k + 1)
              }}
              type="button"
            >
              {isLoading ? 'Memuat…' : 'Muat ulang'}
            </button>
            <button
              className={primaryButtonClass}
              onClick={onAddProduct}
              type="button"
            >
              <Icon name="plus" size={16} />
              <span>Tambah produk</span>
            </button>
          </div>
        }
        description="Statistik penjualan, performa produk terlaris, status pesanan, dan kesehatan stok toko."
        title="Statistik & Ringkasan"
      />

      {error && (
        <AlertMessage
          onRetry={() => {
            setIsLoading(true)
            setError('')
            setReloadKey((key) => key + 1)
          }}
        >
          {error}
        </AlertMessage>
      )}

      {isLoading ? (
        <LoadingState label="Memuat statistik penjualan…" />
      ) : stats ? (
        <>
          {/* 4 KPI Stat Cards */}
          <section
            aria-label="Statistik utama penjualan"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            <article className="rounded-2xl border border-[#eae2f3] bg-white p-5 shadow-[0_4px_14px_rgba(24,19,34,0.03)]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold tracking-wider text-[#6e677a] uppercase">
                  Total Penjualan
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f3edf9] text-[#633e9e]">
                  <Icon name="trendingUp" size={18} />
                </span>
              </div>
              <p className="mt-3 text-2xl font-extrabold tabular-nums text-[#181322]">
                {formatPrice(stats.total_revenue)}
              </p>
              <p className="mt-1 text-xs text-[#6e677a]">
                Terkonfirmasi:{' '}
                <strong className="text-[#24663b]">
                  {formatPrice(stats.paid_revenue)}
                </strong>
              </p>
            </article>

            <button
              className="rounded-2xl border border-[#eae2f3] bg-white p-5 text-left shadow-[0_4px_14px_rgba(24,19,34,0.03)] transition-colors hover:border-[#d5c5eb]"
              onClick={() => onNavigate('orders')}
              type="button"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold tracking-wider text-[#6e677a] uppercase">
                  Total Pesanan
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f3edf9] text-[#633e9e]">
                  <Icon name="bag" size={18} />
                </span>
              </div>
              <p className="mt-3 text-2xl font-extrabold tabular-nums text-[#181322]">
                {stats.total_orders.toLocaleString('id-ID')}
              </p>
              <p className="mt-1 text-xs text-[#6e677a]">
                <strong className="text-[#9a6700]">
                  {stats.orders_by_status?.pending || 0} menunggu
                </strong>{' '}
                · {stats.orders_by_status?.completed || 0} selesai
              </p>
            </button>

            <button
              className="rounded-2xl border border-[#eae2f3] bg-white p-5 text-left shadow-[0_4px_14px_rgba(24,19,34,0.03)] transition-colors hover:border-[#d5c5eb]"
              onClick={() => onNavigate('products')}
              type="button"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold tracking-wider text-[#6e677a] uppercase">
                  Katalog Produk
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f3edf9] text-[#633e9e]">
                  <Icon name="bottle" size={18} />
                </span>
              </div>
              <p className="mt-3 text-2xl font-extrabold tabular-nums text-[#181322]">
                {stats.total_products.toLocaleString('id-ID')}
              </p>
              <p className="mt-1 text-xs text-[#6e677a]">
                {stats.active_products} aktif ·{' '}
                <strong
                  className={
                    stats.low_stock_count > 0 ? 'text-[#b42c47]' : 'text-[#24663b]'
                  }
                >
                  {stats.low_stock_count} stok menipis
                </strong>
              </p>
            </button>

            <button
              className="rounded-2xl border border-[#eae2f3] bg-white p-5 text-left shadow-[0_4px_14px_rgba(24,19,34,0.03)] transition-colors hover:border-[#d5c5eb]"
              onClick={() => onNavigate('categories')}
              type="button"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold tracking-wider text-[#6e677a] uppercase">
                  Pelanggan & Kategori
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f3edf9] text-[#633e9e]">
                  <Icon name="user" size={18} />
                </span>
              </div>
              <p className="mt-3 text-2xl font-extrabold tabular-nums text-[#181322]">
                {stats.total_customers.toLocaleString('id-ID')}
              </p>
              <p className="mt-1 text-xs text-[#6e677a]">
                Pelanggan terdaftar · {stats.total_categories} kategori
              </p>
            </button>
          </section>

          {/* Chart & Order Status Breakdown */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_1fr]">
            {/* 7-Day Revenue Bar Chart */}
            <section className="rounded-2xl border border-[#eae2f3] bg-white p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-[#181322]">
                    Grafik Penjualan 7 Hari Terakhir
                  </h2>
                  <p className="mt-0.5 text-xs text-[#6e677a]">
                    Pendapatan harian dari pesanan aktif
                  </p>
                </div>
              </div>

              <div className="mt-6 grid h-52 grid-cols-7 items-end gap-2 sm:gap-3">
                {(stats.daily_revenue || []).map((day) => {
                  const pct = Math.max(
                    day.revenue > 0 ? 12 : 4,
                    Math.round((Number(day.revenue) / maxDailyRevenue) * 100),
                  )
                  return (
                    <div
                      className="group flex h-full flex-col items-center justify-end gap-2"
                      key={day.date}
                      title={`${day.date}: ${formatPrice(day.revenue)} (${day.orders} pesanan)`}
                    >
                      <span className="hidden text-[10px] font-bold text-[#633e9e] group-hover:block sm:text-[11px]">
                        {day.orders}x
                      </span>
                      <div className="flex w-full flex-1 items-end justify-center rounded-xl bg-[#faf7fd] p-1">
                        <div
                          className={`w-full rounded-lg transition-all duration-300 ${
                            day.revenue > 0
                              ? 'bg-[#6b43a8] group-hover:bg-[#57348f]'
                              : 'bg-[#e9e0f5]'
                          }`}
                          style={{ height: `${pct}%` }}
                        />
                      </div>
                      <span className="text-[11px] font-bold text-[#6e677a]">
                        {day.label}
                      </span>
                    </div>
                  )
                })}
              </div>
            </section>

            {/* Status Distribution */}
            <section className="rounded-2xl border border-[#eae2f3] bg-white p-5">
              <h2 className="text-base font-bold text-[#181322]">
                Distribusi Status Pesanan
              </h2>
              <p className="mt-0.5 text-xs text-[#6e677a]">
                Ringkasan alur pemenuhan pesanan
              </p>

              <div className="mt-5 space-y-3.5">
                {STATUS_META.map((item) => {
                  const count = stats.orders_by_status?.[item.key] || 0
                  const pct =
                    stats.total_orders > 0
                      ? Math.round((count / stats.total_orders) * 100)
                      : 0
                  return (
                    <div key={item.key}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#181322]">
                          {item.label}
                        </span>
                        <span className="tabular-nums text-[#6e677a]">
                          {count} ({pct}%)
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#f3edf9]">
                        <div
                          className={`h-full rounded-full transition-all ${item.bar}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          </div>

          {/* Top Selling Products & Low Stock Alerts */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <section className="rounded-2xl border border-[#eae2f3] bg-white p-5">
              <div className="flex items-center justify-between border-b border-[#f2ecf9] pb-3">
                <div>
                  <h2 className="text-base font-bold text-[#181322]">
                    Produk Terlaris
                  </h2>
                  <p className="mt-0.5 text-xs text-[#6e677a]">
                    Berdasarkan jumlah unit terjual
                  </p>
                </div>
                <button
                  className="text-xs font-bold text-[#633e9e] hover:underline"
                  onClick={() => onNavigate('products')}
                  type="button"
                >
                  Semua produk
                </button>
              </div>

              {stats.top_selling_products?.length ? (
                <div className="mt-3 divide-y divide-[#f2ecf9]">
                  {stats.top_selling_products.map((item, idx) => (
                    <div
                      className="flex items-center justify-between gap-3 py-3"
                      key={item.id}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#f4effa] text-xs font-extrabold text-[#633e9e]">
                          {idx + 1}
                        </span>
                        {item.image ? (
                          <img
                            alt=""
                            className="h-11 w-11 shrink-0 rounded-xl object-cover"
                            src={item.image}
                          />
                        ) : (
                          <div className="h-11 w-11 shrink-0 rounded-xl bg-[#f3edf9]" />
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-[#181322]">
                            {item.name}
                          </p>
                          <p className="text-xs text-[#6e677a]">
                            {item.total_sold} terjual · Sisa stok {item.stock}
                          </p>
                        </div>
                      </div>
                      <strong className="shrink-0 text-sm font-extrabold tabular-nums text-[#633e9e]">
                        {formatPrice(item.total_revenue)}
                      </strong>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="py-8 text-center text-xs text-[#6e677a]">
                  Belum ada data penjualan produk.
                </p>
              )}
            </section>

            {/* Low Stock Alert */}
            <section className="rounded-2xl border border-[#eae2f3] bg-white p-5">
              <div className="flex items-center justify-between border-b border-[#f2ecf9] pb-3">
                <div>
                  <h2 className="text-base font-bold text-[#181322]">
                    Peringatan Stok Menipis
                  </h2>
                  <p className="mt-0.5 text-xs text-[#6e677a]">
                    Produk dengan stok ≤ 5 unit
                  </p>
                </div>
                <button
                  className="text-xs font-bold text-[#633e9e] hover:underline"
                  onClick={() => onNavigate('products')}
                  type="button"
                >
                  Kelola stok
                </button>
              </div>

              {stats.low_stock_items?.length ? (
                <div className="mt-3 divide-y divide-[#f2ecf9]">
                  {stats.low_stock_items.map((item) => (
                    <div
                      className="flex items-center justify-between gap-3 py-3"
                      key={item.id}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        {item.image ? (
                          <img
                            alt=""
                            className="h-10 w-10 shrink-0 rounded-xl object-cover"
                            src={item.image}
                          />
                        ) : (
                          <div className="h-10 w-10 shrink-0 rounded-xl bg-[#f3edf9]" />
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-[#181322]">
                            {item.name}
                          </p>
                          <p className="truncate text-xs text-[#6e677a]">
                            {item.brand} · {item.category || 'Tanpa kategori'}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${
                          item.stock <= 0
                            ? 'bg-[#fdf2f4] text-[#b42c47]'
                            : 'bg-[#fff7e6] text-[#9a6700]'
                        }`}
                      >
                        {item.stock <= 0 ? 'Habis' : `Sisa ${item.stock}`}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="py-8 text-center text-xs text-[#24663b]">
                  Semua stok produk dalam kondisi aman.
                </p>
              )}
            </section>
          </div>

          {/* Recent Orders */}
          <section className="rounded-2xl border border-[#eae2f3] bg-white">
            <div className="flex flex-col gap-3 border-b border-[#eae2f3] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="m-0 text-base font-bold text-[#181322]">
                  Pesanan Terbaru
                </h2>
                <p className="mb-0 mt-0.5 text-xs text-[#6e677a]">
                  Transaksi masuk paling akhir
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  className={secondaryButtonClass}
                  onClick={() => onNavigate('gallery')}
                  type="button"
                >
                  Galeri produk
                </button>
                <button
                  className={secondaryButtonClass}
                  onClick={() => onNavigate('orders')}
                  type="button"
                >
                  Kelola pesanan
                </button>
              </div>
            </div>
            {stats.recent_orders?.length ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead className="bg-[#faf7fd] text-xs text-[#6e677a]">
                    <tr>
                      <th className="px-5 py-3 font-medium">Nomor pesanan</th>
                      <th className="px-5 py-3 font-medium">Pelanggan</th>
                      <th className="px-5 py-3 font-medium">Tanggal</th>
                      <th className="px-5 py-3 font-medium">Status</th>
                      <th className="px-5 py-3 text-right font-medium">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.recent_orders.map((order) => {
                      const badge = STATUS_META.find((s) => s.key === order.status)
                      return (
                        <tr className="border-t border-[#eae2f3]" key={order.id}>
                          <td className="px-5 py-3.5 font-semibold text-[#181322]">
                            {order.order_number}
                          </td>
                          <td className="px-5 py-3.5 text-[#6e677a]">
                            {order.user?.name || 'Pelanggan'}
                          </td>
                          <td className="px-5 py-3.5 text-[#6e677a]">
                            {formatDate(order.created_at)}
                          </td>
                          <td className="px-5 py-3.5">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                                badge?.pill || 'bg-[#f3edf9] text-[#633e9e]'
                              }`}
                            >
                              {badge?.label || order.status}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-right font-semibold tabular-nums text-[#181322]">
                            {formatPrice(order.total_price)}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="m-0 px-5 py-8 text-sm text-[#6e677a]">
                Belum ada pesanan untuk ditampilkan.
              </p>
            )}
          </section>
        </>
      ) : null}
    </div>
  )
}
