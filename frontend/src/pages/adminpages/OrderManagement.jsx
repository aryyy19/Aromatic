import { useAuth } from '../../utils/AuthContext'
import { useEffect, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import ProductImage from '../../components/shared/ProductImage'
import formatPrice from '../../utils/formatPrice'
import { getPaymentMethodLabel, useOrders } from '../../utils/OrderContext'
import {
  AlertMessage, EmptyState, LoadingState, PageHeading, NumberedPagination,
  primaryButtonClass, secondaryButtonClass,
} from '../../components/admin/AdminShared'

const orderStatuses = [
  { value: 'pending', label: 'Menunggu', style: 'bg-[#fff7e6] text-[#9a6700]' },
  { value: 'paid', label: 'Dibayar', style: 'bg-[#eef6ff] text-[#1d5fa7]' },
  { value: 'shipped', label: 'Dikirim', style: 'bg-[#f3edf9] text-[#633e9e]' },
  { value: 'completed', label: 'Selesai', style: 'bg-[#eefaf1] text-[#24663b]' },
  { value: 'cancelled', label: 'Dibatalkan', style: 'bg-[#fdf2f4] text-[#b42c47]' },
]
const display = (value) => value == null || value === '' ? 'Belum tercatat' : value
function formatDate(value) {
  if (!value || Number.isNaN(new Date(value).getTime())) return 'Belum tercatat'
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
}
function StatusBadge({ status }) {
  const item = orderStatuses.find((entry) => entry.value === status)
  return <span className={'inline-block rounded-full px-3 py-1 text-xs ' + (item?.style || 'bg-[#f7f5fa] text-[#6e677a]')}>{item?.label || status}</span>
}
function InfoRow({ label, value }) {
  return <div className="space-y-1"><dt className="text-xs text-[#6e677a]">{label}</dt><dd className="whitespace-pre-wrap break-words text-sm text-[#181322]">{display(value)}</dd></div>
}

function OrderDetailDialog({ onClose, orderId, token }) {
  const orderApi = useOrders()
  const dialogRef = useRef(null)
  const savingRef = useRef(false)
  const [statusDraft, setStatusDraft] = useState('')
  const [saving, setSaving] = useState(false)
  const query = useQuery({
    queryKey: ['adminOrder', token, orderId],
    queryFn: ({ signal }) => orderApi.getAdminOrder(orderId, signal),
    refetchInterval: 15000,
  })
  const order = query.data?.data
  const selectedStatus = statusDraft || order?.status || ''
  const items = order?.items || []
  const quantity = items.reduce((sum, item) => sum + Number(item.quantity), 0)

  useEffect(() => {
    dialogRef.current?.showModal()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previousOverflow }
  }, [])

  async function saveStatus() {
    if (!order || selectedStatus === order.status || savingRef.current || order.status === 'cancelled') return
    savingRef.current = true
    setSaving(true)
    try {
      await orderApi.updateAdminOrderStatus({ orderId: order.id, status: selectedStatus })
      await query.refetch()
      setStatusDraft('')
    } catch {
      // OrderContext menampilkan notifikasi gagal.
    } finally { savingRef.current = false; setSaving(false) }
  }

  return (
    <dialog ref={dialogRef} aria-labelledby="order-detail-title" onCancel={(event) => { event.preventDefault(); if (!savingRef.current) onClose() }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%_-_2rem)] max-w-3xl overflow-y-auto rounded-2xl border border-[#e9e4ee] bg-white p-0 text-[#181322] shadow-xl backdrop:bg-black/40">
      <header className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[#e9e4ee] bg-white px-5 py-4">
        <h2 id="order-detail-title" className="text-lg font-semibold">Detail pesanan</h2>
        <button type="button" disabled={saving} onClick={onClose} className={secondaryButtonClass}>Tutup</button>
      </header>
      <div className="space-y-6 p-5 sm:p-6">
        {query.isPending ? <LoadingState label="Memuat detail pesanan..." /> : query.isError ? <AlertMessage onRetry={() => query.refetch()}>{query.error.message}</AlertMessage> : order && (
          <>
            <section className="rounded-xl border border-[#e9e4ee] p-4">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h3 className="break-all text-sm font-semibold">{order.order_number}</h3><StatusBadge status={order.status} /></div>
              <dl className="grid gap-4 sm:grid-cols-2">
                <InfoRow label="Tanggal pesanan" value={formatDate(order.created_at)} />
                <InfoRow label="Metode pembayaran" value={getPaymentMethodLabel(order.payment_method)} />
              </dl>
            </section>
            <section>
              <h3 className="mb-4 text-sm font-semibold">Informasi pengiriman</h3>
              <dl className="grid gap-4 sm:grid-cols-2">
                <InfoRow label="Nama penerima" value={order.recipient_name} />
                <InfoRow label="Nomor telepon penerima" value={order.phone_number} />
                <div className="sm:col-span-2"><InfoRow label="Alamat pengiriman" value={order.shipping_address} /></div>
                <div className="sm:col-span-2"><InfoRow label="Catatan pesanan" value={order.notes || 'Tidak ada catatan'} /></div>
              </dl>
            </section>
            <section>
              <div className="mb-3 flex items-center justify-between gap-3"><h3 className="text-sm font-semibold">Produk pesanan</h3><span className="text-xs text-[#6e677a]">{items.length} jenis / {quantity} barang</span></div>
              {items.length ? <div className="overflow-x-auto rounded-xl border border-[#e9e4ee]">
                <table className="w-full min-w-[520px] text-left text-sm">
                  <thead className="bg-[#f7f5fa] text-xs text-[#6e677a]"><tr><th scope="col" className="px-3 py-3 font-medium">Produk</th><th scope="col" className="px-3 py-3 text-right font-medium">Harga satuan</th><th scope="col" className="px-3 py-3 text-center font-medium">Jumlah</th><th scope="col" className="px-3 py-3 text-right font-medium">Subtotal</th></tr></thead>
                  <tbody>{items.map((item) => <tr key={item.id} className="border-t border-[#e9e4ee]">
                    <td className="px-3 py-3"><div className="flex items-center gap-3"><div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg"><ProductImage product={item.product} /></div><div className="min-w-0"><p className="font-medium">{item.product?.name || 'Produk tidak tersedia'}</p><p className="mt-1 text-xs text-[#6e677a]">{item.product?.brand || '-'} / {item.product?.category?.name || '-'}</p></div></div></td>
                    <td className="px-3 py-3 text-right tabular-nums">{formatPrice(item.price)}</td>
                    <td className="px-3 py-3 text-center tabular-nums">{item.quantity}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{formatPrice(item.subtotal ?? Number(item.price) * Number(item.quantity))}</td>
                  </tr>)}</tbody>
                </table>
              </div> : <p className="text-sm text-[#6e677a]">Rincian produk belum tersedia.</p>}
              <div className="mt-4 flex items-center justify-between gap-4 border-t border-[#e9e4ee] pt-4 text-sm"><span className="font-medium">Total pesanan</span><strong className="text-lg font-semibold tabular-nums">{formatPrice(order.total_price)}</strong></div>
            </section>
            <section className="border-t border-[#e9e4ee] pt-5">
              <h3 className="mb-3 text-sm font-semibold">Perbarui status</h3>
              {order.status === 'cancelled' ? <p className="text-sm text-[#6e677a]">Pesanan dibatalkan. Status tidak dapat diubah lagi.</p> : (
                <div className="flex flex-col gap-3 sm:flex-row">
                  <label className="flex-1"><span className="sr-only">Status pesanan</span><select disabled={saving} value={selectedStatus} onChange={(event) => setStatusDraft(event.target.value)} className="min-h-10 w-full rounded-lg border border-[#e9e4ee] bg-white px-3 text-sm focus:border-[#633e9e]">{orderStatuses.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}</select></label>
                  <button type="button" disabled={saving || selectedStatus === order.status} onClick={saveStatus} className={primaryButtonClass}>{saving ? 'Menyimpan...' : 'Simpan status'}</button>
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </dialog>
  )
}

export default function OrderManagement() {
  const { token } = useAuth()
  const orderApi = useOrders()
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [selectedOrderId, setSelectedOrderId] = useState(null)
  const query = useQuery({
    queryKey: ['adminOrders', token, page, statusFilter],
    queryFn: ({ signal }) => orderApi.getAdminOrders({ page, status: statusFilter }, signal),
    refetchInterval: 15000,
  })
  const orders = query.data?.data || []
  const meta = query.data?.meta

  return (
    <div className="space-y-6">
      <PageHeading title="Pesanan" description="Satu pesanan memuat produk dalam satu kali checkout." />
      <label className="flex items-center gap-3 text-sm text-[#6e677a]">Status pesanan<select value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(1) }} className="min-h-10 rounded-lg border border-[#e9e4ee] bg-white px-3 text-sm text-[#181322]"><option value="">Semua status</option>{orderStatuses.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}</select></label>
      {query.isError ? <AlertMessage onRetry={() => query.refetch()}>{query.error.message}</AlertMessage> : query.isPending ? <LoadingState label="Memuat pesanan..." /> : orders.length ? (
        <section className="overflow-hidden rounded-xl border border-[#e9e4ee] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-[#f7f5fa] text-xs text-[#6e677a]"><tr>{['Pesanan', 'Penerima', 'Produk', 'Total', 'Status', 'Aksi'].map((heading) => <th key={heading} scope="col" className="px-4 py-3 font-medium">{heading}</th>)}</tr></thead>
              <tbody>{orders.map((order) => {
                const items = order.items || []
                const product = items[0]?.product
                const quantity = items.reduce((sum, item) => sum + Number(item.quantity), 0)
                return <tr key={order.id} className="border-t border-[#e9e4ee]">
                  <td className="px-4 py-4"><p className="font-medium">{order.order_number}</p><p className="mt-1 text-xs text-[#6e677a]">{formatDate(order.created_at)}</p><p className="mt-1 text-xs text-[#6e677a]">{getPaymentMethodLabel(order.payment_method)}</p></td>
                  <td className="max-w-52 px-4 py-4"><p className="break-words font-medium">{display(order.recipient_name)}</p></td>
                  <td className="max-w-64 px-4 py-4"><div className="flex items-center gap-3"><div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg"><ProductImage product={product} /></div><div><p className="break-words text-sm">{product?.name || 'Produk tidak tersedia'}</p><p className="mt-1 text-xs text-[#6e677a]">{items.length} jenis / {quantity} barang</p></div></div></td>
                  <td className="whitespace-nowrap px-4 py-4 font-medium tabular-nums">{formatPrice(order.total_price)}</td>
                  <td className="px-4 py-4"><StatusBadge status={order.status} /></td>
                  <td className="px-4 py-4"><button type="button" onClick={() => setSelectedOrderId(order.id)} className={secondaryButtonClass}>Lihat detail</button></td>
                </tr>
              })}</tbody>
            </table>
          </div>
          <div className="border-t border-[#e9e4ee] px-4"><NumberedPagination ariaLabel="Halaman pesanan" currentPage={meta?.current_page || page} lastPage={meta?.last_page || 1} onChange={setPage} /></div>
        </section>
      ) : <EmptyState>{statusFilter ? 'Tidak ada pesanan dengan status ini.' : 'Belum ada pesanan masuk.'}</EmptyState>}
      {selectedOrderId && <OrderDetailDialog key={selectedOrderId} token={token} orderId={selectedOrderId} onClose={() => setSelectedOrderId(null)} />}
    </div>
  )
}
