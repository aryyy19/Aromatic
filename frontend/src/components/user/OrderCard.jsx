import { useRef, useState } from 'react'
import Icon from '../shared/Icon'
import { getPaymentMethodLabel, useOrders } from '../../utils/OrderContext'
import formatPrice from '../../utils/formatPrice'
import ProductImage from '../shared/ProductImage'
import { enrichProduct } from '../../utils/catalogData'
import { ORDER_STATUS_LABELS, formatMemberDate } from '../../utils/orderDisplay'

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

// Fungsi OrderStatusTimeline menangani satu langkah pada fitur terkait.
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
              className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-semibold ${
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

// Fungsi OrderCard menangani satu langkah pada fitur terkait.
export default function OrderCard({ isExpanded, onToggle, order, onOrderChange }) {
  const orderApi = useOrders()
  const [confirmCancel, setConfirmCancel] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const cancellingRef = useRef(false)
  const items = Array.isArray(order.items) ? order.items : []
  const firstProduct = items[0]?.product
  const productName = firstProduct?.name || 'Produk tidak tersedia'
  const totalQuantity = items.reduce((sum, item) => sum + Number(item.quantity || 0), 0)

  async function cancelOrder() {
    if (cancellingRef.current || order.status !== 'pending') return
    cancellingRef.current = true
    setCancelling(true)
    try {
      const response = await orderApi.cancelUserOrder(order.id)
      onOrderChange(response.data)
      setConfirmCancel(false)
    } catch {
      // OrderContext menampilkan notifikasi gagal.
    } finally { cancellingRef.current = false; setCancelling(false) }
  }

  return (
    <article className="overflow-hidden rounded-2xl border border-[#efeaf5] bg-white transition-colors hover:border-[#dfd2ef]">
      <button
        aria-expanded={isExpanded}
        aria-controls={'order-detail-' + order.id}
        className="flex w-full flex-col gap-3 p-4 text-left"
        onClick={onToggle}
        type="button"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <span className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-[#f4effa]">
              <ProductImage product={firstProduct} />
            </span>
            <div className="min-w-0">
              <span className="block break-words text-sm font-semibold text-[#181322]">
                {productName}
              </span>
              {items.length > 1 && <span className="mt-1 block text-xs text-[#6e677a]">+{items.length - 1} produk lainnya</span>}
              <span className="block text-[11px] text-[#6e677a]">
                {formatMemberDate(order.created_at, true)}
                {totalQuantity > 0 ? ` • ${totalQuantity} item` : ''}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span
              className={`rounded-full px-3 py-1 text-[10px] font-bold ${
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
            Metode: <strong className="text-[#181322]">{getPaymentMethodLabel(order.payment_method)}</strong>
          </span>
          <strong className="text-sm font-semibold text-[#633e9e]">
            {formatPrice(order.total_price)}
          </strong>
        </div>
      </button>

      {isExpanded && (
        <div id={'order-detail-' + order.id} className="space-y-4 border-t border-[#f2ecf9] bg-[#fcfbfe] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-[#6e677a]">Nomor pesanan</span>
            <strong className="break-all font-semibold text-[#181322]">{order.order_number}</strong>
          </div>
          <OrderStatusTimeline status={order.status} />

          {order.shipping_address && (
            <div className="flex items-start gap-2.5 rounded-xl border border-[#efeaf5] bg-white p-3 text-xs">
              <span className="mt-0.5 shrink-0 text-[#633e9e]">
                <Icon name="mapPin" size={15} />
              </span>
              <div>
                <span className="block text-[10px] font-bold text-[#8c839b]">
                  Alamat Pengiriman
                </span>
                <p className="mt-0.5 leading-relaxed text-[#181322]">
                  {order.shipping_address}
                  {order.recipient_name && <span className="mt-1 block font-semibold">Penerima: {order.recipient_name}</span>}
                </p>
              </div>
            </div>
          )}

          {items.length > 0 && (
            <div className="space-y-2">
              <span className="block text-[10px] font-bold text-[#8c839b]">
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
                      <strong className="shrink-0 text-xs font-semibold text-[#181322]">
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
          {order.status === 'pending' && (
            <div className="border-t border-[#e9e4ee] pt-4">
              {confirmCancel ? <div className="space-y-3 rounded-xl border border-[#f1c4cd] bg-white p-4">
                <p className="text-sm font-medium text-[#181322]">Batalkan seluruh pesanan ini?</p>
                <p className="text-xs leading-6 text-[#6e677a]">Semua {totalQuantity} barang dalam pesanan ini akan dibatalkan.</p>
                <div className="flex flex-wrap gap-3">
                  <button type="button" disabled={cancelling} onClick={() => setConfirmCancel(false)} className="rounded-lg border border-[#e9e4ee] px-4 py-2 text-xs text-[#6e677a] disabled:opacity-50">Tetap pesan</button>
                  <button type="button" disabled={cancelling} onClick={cancelOrder} className="rounded-lg bg-[#b42c47] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50">{cancelling ? 'Membatalkan...' : 'Ya, batalkan'}</button>
                </div>
              </div> : <button type="button" onClick={() => setConfirmCancel(true)} className="rounded-lg border border-[#f1c4cd] px-4 py-2 text-xs font-medium text-[#b42c47] hover:bg-[#fdf2f4]">Batalkan pesanan</button>}
            </div>
          )}
        </div>
      )}
    </article>
  )
}

