import { useCallback, useEffect, useState } from 'react'
import formatPrice from '../../components/common/formatPrice'
import {
  getAdminCategories,
  getAdminOrders,
  getAdminProducts,
} from '../../api/adminApi'
import {
  AlertMessage,
  LoadingState,
  PageHeading,
  secondaryButtonClass,
} from '../../components/admin/AdminShared'

function getTotal(payload) {
  return payload.meta?.total ?? payload.data.length
}

function formatDate(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Tanggal tidak tersedia'

  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

const statusLabels = {
  pending: 'Menunggu',
  paid: 'Dibayar',
  shipped: 'Dikirim',
  completed: 'Selesai',
  cancelled: 'Dibatalkan',
}

export default function AdminOverview({ onNavigate, token }) {
  const [summary, setSummary] = useState(null)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [reloadKey, setReloadKey] = useState(0)

  const loadSummary = useCallback(async (signal) => {
    try {
      const [products, categories, orders] = await Promise.all([
        getAdminProducts(token, { page: 1, perPage: 1 }, signal),
        getAdminCategories(token, signal),
        getAdminOrders(token, 1, signal),
      ])

      setSummary({
        categories: categories.data.length,
        orders: getTotal(orders),
        products: getTotal(products),
        recentOrders: orders.data.slice(0, 5),
      })
    } catch (requestError) {
      if (!signal.aborted && requestError.name !== 'AbortError') {
        setError(requestError.message)
      }
    } finally {
      if (!signal.aborted) {
        setIsLoading(false)
      }
    }
  }, [token])

  useEffect(() => {
    const controller = new AbortController()
    Promise.resolve().then(() => {
      if (!controller.signal.aborted) {
        return loadSummary(controller.signal)
      }
    })
    return () => controller.abort()
  }, [loadSummary, reloadKey])

  return (
    <>
      <PageHeading
        description="Ringkasan data yang saat ini tersedia di katalog dan pesanan."
        title="Ringkasan"
      />

      {error && (
        <div className="mb-5">
            <AlertMessage
              onRetry={() => {
                setIsLoading(true)
                setError('')
                setReloadKey((key) => key + 1)
              }}
            >
            {error}
          </AlertMessage>
        </div>
      )}

      {isLoading ? (
        <LoadingState label="Memuat ringkasan…" />
      ) : summary ? (
        <>
          <section
            aria-label="Jumlah data"
            className="grid gap-4 sm:grid-cols-3"
          >
            {[
              { label: 'Produk', value: summary.products },
              { label: 'Kategori', value: summary.categories },
              { label: 'Pesanan', value: summary.orders },
            ].map((item) => (
              <article
                className="rounded-xl border border-[#eae2f3] bg-white p-5"
                key={item.label}
              >
                <p className="m-0 text-sm text-[#6e677a]">{item.label}</p>
                <p className="mb-0 mt-3 text-3xl font-medium tabular-nums text-[#181322]">
                  {item.value.toLocaleString('id-ID')}
                </p>
              </article>
            ))}
          </section>

          <section className="mt-8 rounded-xl border border-[#eae2f3] bg-white">
            <div className="flex flex-col gap-3 border-b border-[#eae2f3] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="m-0 text-base font-medium text-[#181322]">
                  Pesanan terbaru
                </h2>
                <p className="mb-0 mt-1 text-xs text-[#6e677a]">
                  Menampilkan data yang dikirim endpoint admin.
                </p>
              </div>
              <button
                className={secondaryButtonClass}
                onClick={() => onNavigate('orders')}
                type="button"
              >
                Buka pesanan
              </button>
            </div>
            {summary.recentOrders.length ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px] text-left text-sm">
                  <thead className="bg-[#faf7fd] text-xs text-[#6e677a]">
                    <tr>
                      <th className="px-5 py-3 font-medium">Nomor pesanan</th>
                      <th className="px-5 py-3 font-medium">Tanggal</th>
                      <th className="px-5 py-3 font-medium">Status</th>
                      <th className="px-5 py-3 text-right font-medium">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.recentOrders.map((order) => (
                      <tr className="border-t border-[#eae2f3]" key={order.id}>
                        <td className="px-5 py-4 font-medium text-[#181322]">
                          {order.order_number}
                        </td>
                        <td className="px-5 py-4 text-[#6e677a]">
                          {formatDate(order.created_at)}
                        </td>
                        <td className="px-5 py-4 text-[#6e677a]">
                          {statusLabels[order.status] || order.status}
                        </td>
                        <td className="px-5 py-4 text-right tabular-nums text-[#181322]">
                          {formatPrice(order.total_price)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="m-0 px-5 py-8 text-sm text-[#6e677a]">
                Belum ada pesanan untuk ditampilkan.
              </p>
            )}
          </section>

          <section className="mt-6 flex flex-wrap gap-3">
            <button
              className={secondaryButtonClass}
              onClick={() => onNavigate('products')}
              type="button"
            >
              Kelola produk
            </button>
            <button
              className={secondaryButtonClass}
              onClick={() => onNavigate('categories')}
              type="button"
            >
              Kelola kategori
            </button>
          </section>
        </>
      ) : null}
    </>
  )
}
