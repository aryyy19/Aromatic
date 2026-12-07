import { useCallback, useEffect, useState } from 'react'
import formatPrice from '../../components/admin/formatPrice'
import { getPaymentMethodLabel, useOrders } from '../../utils/OrderContext'
import {
  AlertMessage,
  EmptyState,
  LoadingState,
  PageHeading,
  Pagination,
  secondaryButtonClass,
} from '../../components/admin/AdminShared'

const orderStatuses = [
  { value: 'pending', label: 'Menunggu' },
  { value: 'paid', label: 'Dibayar' },
  { value: 'shipped', label: 'Dikirim' },
  { value: 'completed', label: 'Selesai' },
  { value: 'cancelled', label: 'Dibatalkan' },
]

// Fungsi statusLabel menangani satu langkah pada fitur terkait.
function statusLabel(status) {
  return orderStatuses.find((item) => item.value === status)?.label || status
}

// Fungsi formatDate menangani satu langkah pada fitur terkait.
function formatDate(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'

  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

// Fungsi OrderDetailDialog menangani satu langkah pada fitur terkait.
function OrderDetailDialog({ onClose, orderId }) {
  const orderApi = useOrders()
  const [order, setOrder] = useState(null)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const controller = new AbortController()
    orderApi.getAdminOrder(orderId, controller.signal)
      .then((response) => setOrder(response.data))
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') setError(requestError.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })

    return () => controller.abort()
  }, [orderApi, orderId])

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#181322]/45 p-0 sm:items-center sm:p-5">
      <section
        aria-labelledby="order-detail-title"
        aria-modal="true"
        className="max-h-[92vh] w-full max-w-[640px] overflow-y-auto rounded-t-2xl bg-white p-5 sm:rounded-2xl sm:p-7"
        role="dialog"
      >
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2
            className="m-0 text-2xl font-semibold tracking-tight text-[#181322]"
            id="order-detail-title"
          >
            Detail pesanan
          </h2>
          <button
            className={secondaryButtonClass}
            onClick={onClose}
            type="button"
          >
            Tutup
          </button>
        </div>
        {isLoading ? (
          <LoadingState label="Memuat detail pesanan…" />
        ) : error ? (
          <AlertMessage>{error}</AlertMessage>
        ) : order ? (
          <>
            <dl className="grid grid-cols-2 gap-4 rounded-xl bg-[#faf7fd] p-4 text-sm">
              <div>
                <dt className="text-xs text-[#6e677a]">Nomor pesanan</dt>
                <dd className="mb-0 mt-1 font-medium text-[#181322]">
                  {order.order_number}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#6e677a]">Status</dt>
                <dd className="mb-0 mt-1 text-[#181322]">
                  {statusLabel(order.status)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#6e677a]">Metode pembayaran</dt>
                <dd className="mb-0 mt-1 text-[#181322]">
                  {getPaymentMethodLabel(order.payment_method)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#6e677a]">Tanggal</dt>
                <dd className="mb-0 mt-1 text-[#181322]">
                  {formatDate(order.created_at)}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs text-[#6e677a]">Alamat pengiriman</dt>
                <dd className="mb-0 mt-1 whitespace-pre-line text-[#181322]">
                  {order.shipping_address}
                </dd>
              </div>
            </dl>

            <h3 className="mb-3 mt-6 text-sm font-medium text-[#181322]">
              Item pesanan
            </h3>
            <div className="divide-y divide-[#eae2f3] rounded-xl border border-[#eae2f3]">
              {order.items?.map((item) => (
                <div
                  className="flex items-center justify-between gap-4 px-4 py-3"
                  key={item.id}
                >
                  <div>
                    <p className="m-0 text-sm font-medium text-[#181322]">
                      {item.product?.name || 'Produk tidak tersedia'}
                    </p>
                    <p className="mb-0 mt-1 text-xs text-[#6e677a]">
                      {item.quantity} × {formatPrice(item.price)}
                    </p>
                  </div>
                  <span className="text-sm tabular-nums text-[#181322]">
                    {formatPrice(item.subtotal)}
                  </span>
                </div>
              ))}
              <div className="flex justify-between gap-4 px-4 py-4 text-sm font-medium">
                <span>Total</span>
                <span className="tabular-nums">{formatPrice(order.total_price)}</span>
              </div>
            </div>
          </>
        ) : null}
      </section>
    </div>
  )
}

export default function OrderManagement() {
  const orderApi = useOrders()
  const loadAdminOrders = useCallback((filters, signal) => orderApi.getAdminOrders(filters, signal), [orderApi])
  const [orders, setOrders] = useState([])
  const [meta, setMeta] = useState(null)
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [selectedOrderId, setSelectedOrderId] = useState(null)
  const [busyOrderId, setBusyOrderId] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    loadAdminOrders({ page, status: statusFilter }, controller.signal)
      .then((response) => {
        setOrders(response.data)
        setMeta(response.meta)
      })
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') setError(requestError.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })

    return () => controller.abort()
  }, [loadAdminOrders, page, reloadKey, statusFilter])

  // Fungsi reloadOrders menangani satu langkah pada fitur terkait.
function reloadOrders() {
    setError('')
    setIsLoading(true)
    setReloadKey((key) => key + 1)
  }

  // Fungsi handleStatusChange menangani satu langkah pada fitur terkait.
async function handleStatusChange(order, status) {
    setBusyOrderId(order.id)
    setError('')
    setNotice('')

    try {
      await orderApi.updateAdminOrderStatus({ orderId: order.id, status })
      setNotice(`Status pesanan ${order.order_number} berhasil diperbarui.`)
      setIsLoading(true)
      setReloadKey((key) => key + 1)
    } catch (updateError) {
      setError(updateError.message)
    } finally {
      setBusyOrderId(null)
    }
  }

  return (
    <>
      <PageHeading
        action={
          <button
            className={secondaryButtonClass}
            disabled={isLoading}
            onClick={reloadOrders}
            type="button"
          >
            {isLoading ? 'Memuat…' : 'Muat ulang'}
          </button>
        }
        description="Periksa detail pesanan dan perbarui status sesuai proses pemenuhan."
        title="Pesanan"
      />

      {error && (
        <div className="mb-4">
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
      {notice && (
        <div className="mb-4">
          <AlertMessage tone="success">{notice}</AlertMessage>
        </div>
      )}

      <div className="mb-4 flex flex-wrap gap-2">
        {[
          { value: '', label: 'Semua' },
          ...orderStatuses,
        ].map((chip) => (
          <button
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
              statusFilter === chip.value
                ? 'bg-[#633e9e] text-white'
                : 'bg-white border border-[#eae2f3] text-[#6e677a] hover:bg-[#f4effa]'
            }`}
            key={chip.value || 'all'}
            onClick={() => {
              setIsLoading(true)
              setStatusFilter(chip.value)
              setPage(1)
            }}
            type="button"
          >
            {chip.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <LoadingState label="Memuat pesanan…" />
      ) : orders.length ? (
        <section className="overflow-hidden rounded-xl border border-[#eae2f3] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="bg-[#faf7fd] text-xs text-[#6e677a]">
                <tr>
                  <th className="px-4 py-3 font-medium">Pesanan</th>
                  <th className="px-4 py-3 font-medium">Pelanggan</th>
                  <th className="px-4 py-3 font-medium">Tanggal</th>
                  <th className="px-4 py-3 text-right font-medium">Total</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 text-right font-medium">Detail</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr className="border-t border-[#eae2f3]" key={order.id}>
                    <td className="px-4 py-4">
                      <p className="m-0 font-medium text-[#181322]">
                        {order.order_number}
                      </p>
                      <p className="mb-0 mt-0.5 text-xs text-[#6e677a]">
                        {getPaymentMethodLabel(order.payment_method)}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      <p className="m-0 text-sm text-[#181322]">
                        {order.user?.name || 'Pelanggan'}
                      </p>
                      <p className="mb-0 mt-0.5 text-xs text-[#6e677a]">
                        {order.user?.email || '—'}
                      </p>
                    </td>
                    <td className="px-4 py-4 text-[#6e677a]">
                      {formatDate(order.created_at)}
                    </td>
                    <td className="px-4 py-4 text-right tabular-nums text-[#181322]">
                      {formatPrice(order.total_price)}
                    </td>
                    <td className="px-4 py-4">
                      <select
                        aria-label={`Status ${order.order_number}`}
                        className="min-h-10 rounded-lg border border-[#eae2f3] bg-white px-2 text-sm text-[#181322] outline-none focus:border-[#633e9e] disabled:opacity-60"
                        disabled={
                          order.status === 'cancelled' ||
                          busyOrderId === order.id
                        }
                        onChange={(event) =>
                          handleStatusChange(order, event.target.value)
                        }
                        value={order.status}
                      >
                        {orderStatuses.map((status) => (
                          <option key={status.value} value={status.value}>
                            {status.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-4 text-right">
                      <button
                        className={secondaryButtonClass}
                        onClick={() => setSelectedOrderId(order.id)}
                        type="button"
                      >
                        Lihat
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border-t border-[#eae2f3] px-4 py-1">
            <Pagination
              currentPage={meta?.current_page || page}
              lastPage={meta?.last_page || 1}
              onChange={(nextPage) => {
                setIsLoading(true)
                setPage(nextPage)
              }}
              total={meta?.total ?? orders.length}
            />
          </div>
        </section>
      ) : (
        <EmptyState>Belum ada pesanan.</EmptyState>
      )}

      {selectedOrderId && (
        <OrderDetailDialog
          onClose={() => setSelectedOrderId(null)}
          orderId={selectedOrderId}
        />
      )}
    </>
  )
}
