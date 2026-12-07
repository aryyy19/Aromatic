import { useAuth } from '../../utils/AuthContext'
import { useOutletContext } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import ProductImage from '../../components/shared/ProductImage'
import formatPrice from '../../utils/formatPrice'
import { useProducts } from '../../utils/ProductContext'
import { AlertMessage, LoadingState, PageHeading } from '../../components/admin/AdminShared'

const STATUS_META = [
  { key: 'pending', label: 'Menunggu', pill: 'bg-[#fff7e6] text-[#9a6700]' },
  { key: 'paid', label: 'Dibayar', pill: 'bg-[#eef6ff] text-[#1d5fa7]' },
  { key: 'shipped', label: 'Dikirim', pill: 'bg-[#f3edf9] text-[#633e9e]' },
  { key: 'completed', label: 'Selesai', pill: 'bg-[#eefaf1] text-[#24663b]' },
  { key: 'cancelled', label: 'Dibatalkan', pill: 'bg-[#fdf2f4] text-[#b42c47]' },
]
const number = (value) => Number(value || 0).toLocaleString('id-ID')
function formatDate(value) {
  if (!value || Number.isNaN(new Date(value).getTime())) return 'Tanggal belum tersedia'
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(new Date(value))
}

export default function AdminOverview() {
  const { token } = useAuth()
  const { onNavigate } = useOutletContext()
  const productApi = useProducts()
  const query = useQuery({
    queryKey: ['adminStats', token],
    queryFn: ({ signal }) => productApi.getAdminStats(token, signal),
    staleTime: 30000,
    refetchInterval: 15000,
  })
  const stats = query.data?.data
  const pending = Number(stats?.orders_by_status?.pending || 0)
  const paid = Number(stats?.orders_by_status?.paid || 0)

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeading title="Dashboard" description="Pantau pesanan dan ketersediaan parfum di toko." />
      {query.isError && <AlertMessage onRetry={() => query.refetch()}>{query.error.message}</AlertMessage>}
      {query.isPending ? <LoadingState label="Memuat ringkasan toko..." /> : stats && (
        <>
          <section aria-label="Ringkasan toko" className="grid gap-3 sm:grid-cols-3">
            {[
              { label: 'Penjualan terkonfirmasi', value: formatPrice(stats.paid_revenue), note: 'Pesanan dibayar, dikirim, dan selesai' },
              { label: 'Total pesanan', value: number(stats.total_orders), note: pending + ' menunggu pembayaran', section: 'orders' },
              { label: 'Produk aktif', value: number(stats.active_products), note: number(stats.total_products) + ' produk di katalog', section: 'products' },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-[#e9e4ee] bg-white p-5">
                <p className="text-sm text-[#6e677a]">{item.label}</p>
                <p className="mt-3 break-words text-2xl font-semibold tabular-nums text-[#181322]">{item.value}</p>
                <p className="mt-2 text-xs leading-5 text-[#6e677a]">{item.note}</p>
                {item.section && <button type="button" onClick={() => onNavigate(item.section)} className="mt-2 rounded py-1 text-xs font-medium text-[#633e9e] hover:underline">{item.section === 'orders' ? 'Kelola pesanan' : 'Kelola produk'}</button>}
              </div>
            ))}
          </section>

          <section className="overflow-hidden rounded-xl border border-[#e9e4ee] bg-white">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e9e4ee] p-5">
              <div>
                <h2 className="text-base font-semibold text-[#181322]">Pesanan terbaru</h2>
                <p className="mt-1 text-xs text-[#6e677a]">{pending} menunggu pembayaran, {paid} sudah dibayar.</p>
              </div>
              <button type="button" onClick={() => onNavigate('orders')} className="rounded py-2 text-xs font-medium text-[#633e9e] hover:underline">Lihat semua pesanan</button>
            </div>
            {stats.recent_orders?.length ? (
              <div className="divide-y divide-[#e9e4ee]">
                {stats.recent_orders.map((order) => {
                  const product = order.items?.[0]?.product
                  const badge = STATUS_META.find((item) => item.key === order.status)
                  return (
                    <article key={order.id} className="flex flex-wrap items-center justify-between gap-4 p-5">
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-[#f7f5fa]"><ProductImage product={product} /></div>
                        <div className="min-w-0">
                          <h3 className="break-words text-sm font-medium text-[#181322]">{product?.name || 'Produk tidak tersedia'}</h3>
                          {order.items?.length > 1 && <p className="mt-1 text-xs text-[#6e677a]">+{order.items.length - 1} produk lainnya</p>}
                          <p className="mt-1 break-words text-xs text-[#6e677a]">Penerima: {order.recipient_name || 'Belum tercatat'}</p>
                          <p className="mt-1 text-xs text-[#6e677a]">{formatDate(order.created_at)}</p>
                          <p className="mt-1 break-all text-xs text-[#7c7488]">{order.order_number}</p>
                        </div>
                      </div>
                      <div className="ml-auto shrink-0 space-y-2 text-right">
                        <p className="text-sm font-semibold tabular-nums text-[#181322]">{formatPrice(order.total_price)}</p>
                        <span className={`inline-block rounded-full px-3 py-1 text-xs ${badge?.pill || 'bg-[#f7f5fa] text-[#6e677a]'}`}>{badge?.label || order.status}</span>
                      </div>
                    </article>
                  )
                })}
              </div>
            ) : <p className="p-5 text-sm text-[#6e677a]">Belum ada pesanan masuk.</p>}
          </section>

          <section className="rounded-xl border border-[#e9e4ee] bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-[#181322]">Perlu cek stok</h2>
                <p className="mt-1 text-xs text-[#6e677a]">{number(stats.low_stock_count)} produk memiliki stok 5 atau kurang.</p>
              </div>
              <button type="button" onClick={() => onNavigate('products')} className="rounded py-2 text-xs font-medium text-[#633e9e] hover:underline">Kelola stok</button>
            </div>
            {stats.low_stock_items?.length ? <div className="mt-4 divide-y divide-[#e9e4ee]">
              {stats.low_stock_items.map((product) => (
                <div key={product.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-[#f7f5fa]"><ProductImage product={product} /></div>
                    <div className="min-w-0"><p className="break-words text-sm font-medium text-[#181322]">{product.name}</p><p className="mt-1 text-xs text-[#6e677a]">{product.is_active ? 'Aktif' : 'Tidak aktif'}</p></div>
                  </div>
                  <span className={`shrink-0 text-xs font-medium ${Number(product.stock) <= 0 ? 'text-[#b42c47]' : 'text-[#9a6700]'}`}>{Number(product.stock) <= 0 ? 'Habis' : 'Sisa ' + product.stock}</span>
                </div>
              ))}
            </div> : <p className="mt-4 text-sm text-[#6e677a]">Tidak ada produk dengan stok menipis.</p>}
          </section>


        </>
      )}
    </div>
  )
}
