import { useContext } from 'react'
import { StoreContext } from '../../utils/CartState'
import { useNavigate, useOutletContext } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import ProductImage from '../../components/shared/ProductImage'
import formatPrice from '../../utils/formatPrice'
import Icon from '../../components/shared/Icon'
import useDocumentSeo from '../../utils/useDocumentSeo'

export default function CartPage() {
  const { cart, cartError: error, isCartLoading: isLoading, updateItemQuantity: onUpdateQuantity, removeItem: onRemove } = useContext(StoreContext)
  const { onProductOpen, onOpenExplore: onExplore } = useOutletContext()
  const navigate = useNavigate()
  const onCheckout = ids => navigate('/checkout?cart_ids=' + encodeURIComponent(ids.join(',')))
  const [excluded, setExcluded] = useState([])
  const [updating, setUpdating] = useState(false)
  const actionRef = useRef(false)
  useDocumentSeo({ title: 'Keranjang | Aromatic', description: 'Pilih parfum dan atur jumlah sebelum checkout.' })
  const canBuy = (item) => item.product && item.product.is_active !== false && Number(item.product.stock) >= Number(item.quantity) && Number(item.quantity) > 0
  const available = cart.filter(canBuy)
  const selected = available.filter((item) => !excluded.includes(String(item.cartItemId)))
  const quantity = selected.reduce((sum, item) => sum + Number(item.quantity), 0)
  const total = selected.reduce((sum, item) => sum + Number(item.product.price) * Number(item.quantity), 0)
  const allSelected = available.length > 0 && selected.length === available.length

  useEffect(() => {
    if (error) toast.error(error, { id: 'cart-error' })
  }, [error])

  async function update(action, message = 'Jumlah produk berhasil diperbarui.') {
    if (actionRef.current) return
    actionRef.current = true
    setUpdating(true)
    try {
      const result = await action()
      if (result !== false) toast.success(message, { id: 'cart-action' })
    } catch (failure) {
      toast.error(failure.message || 'Perubahan keranjang gagal disimpan.', { id: 'cart-error' })
    } finally { actionRef.current = false; setUpdating(false) }
  }

  return (
    <div className="mx-auto flex h-[calc(100dvh_-_13rem)] min-h-80 max-h-[56rem] max-w-4xl flex-col gap-5 md:h-[calc(100dvh_-_14rem)]">
      <header className="shrink-0">
        <h1 className="text-2xl font-semibold text-[#181322]">Keranjang</h1>
        <p className="mt-2 text-sm text-[#6e677a]">Pilih produk yang ingin dibeli, lalu atur jumlahnya.</p>
      </header>
      {isLoading ? <p role="status" className="py-8 text-sm text-[#6e677a]">Memuat keranjang...</p> : cart.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#e9e4ee] px-6 py-12 text-center">
          <h2 className="text-lg font-medium text-[#181322]">Keranjang masih kosong</h2>
          <p className="mt-2 text-sm text-[#6e677a]">Temukan parfum yang cocok untuk Anda di katalog.</p>
          <button type="button" onClick={onExplore} className="mt-5 rounded-xl bg-[#633e9e] px-5 py-3 text-sm font-semibold text-white">Lihat katalog</button>
        </div>
      ) : (
        <>
          <label className="flex shrink-0 items-center gap-3 border-b border-[#e9e4ee] pb-4 text-sm text-[#181322]">
            <input type="checkbox" checked={allSelected} disabled={updating || !available.length} onChange={() => setExcluded(allSelected ? cart.map((item) => String(item.cartItemId)) : [])} className="h-4 w-4 accent-[#633e9e]" />
            Pilih semua <span className="text-[#6e677a]">({selected.length} produk dipilih)</span>
          </label>
          <div role="region" aria-label="Daftar produk keranjang" tabIndex={0} className="min-h-0 flex-1 divide-y divide-[#e9e4ee] overflow-y-auto overscroll-contain px-1 focus-visible:outline-2 focus-visible:outline-[#633e9e]">
            {cart.map((item) => {
              const product = item.product
              const id = String(item.cartItemId)
              return (
                <article key={id} className="flex items-start gap-3 py-5 sm:gap-4">
                  <input aria-label={'Pilih ' + (product?.name || 'produk')} type="checkbox" checked={canBuy(item) && !excluded.includes(id)} disabled={updating || !canBuy(item)} onChange={(event) => setExcluded((current) => event.target.checked ? current.filter((value) => value !== id) : [...current, id])} className="mt-6 h-4 w-4 shrink-0 accent-[#633e9e]" />
                  <button type="button" disabled={!product} onClick={() => onProductOpen(product)} aria-label={'Lihat ' + (product?.name || 'produk')} className="h-20 w-20 shrink-0 overflow-hidden rounded-xl sm:h-24 sm:w-24"><ProductImage product={product} /></button>
                  <div className="min-w-0 flex-1 space-y-2">
                    <button type="button" disabled={!product} onClick={() => onProductOpen(product)} className="text-left text-sm font-semibold text-[#181322] hover:text-[#633e9e]">{product?.name || 'Produk tidak tersedia'}</button>
                    <p className="text-sm text-[#633e9e]">{formatPrice(product?.price || 0)}</p>
                    {!canBuy(item) && <p className="text-xs text-red-700">{product && Number(product.stock) > 0 && product.is_active !== false ? 'Jumlah melebihi stok. Kurangi jumlah pembelian.' : 'Produk sedang tidak tersedia.'}</p>}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="inline-flex items-center rounded-lg border border-[#e9e4ee]">
                        <button aria-label={'Kurangi jumlah ' + product?.name} type="button" disabled={updating || Number(item.quantity) <= 1} onClick={() => update(() => onUpdateQuantity(item.cartItemId, Number(item.quantity) - 1))} className="h-9 w-9 text-lg disabled:opacity-30">−</button>
                        <span aria-live="polite" className="min-w-8 text-center text-sm tabular-nums">{item.quantity}</span>
                        <button aria-label={'Tambah jumlah ' + product?.name} type="button" disabled={updating || !product || product.is_active === false || Number(item.quantity) >= Number(product.stock)} onClick={() => update(() => onUpdateQuantity(item.cartItemId, Number(item.quantity) + 1))} className="h-9 w-9 text-lg disabled:opacity-30">+</button>
                      </div>
                      <button type="button" disabled={updating} onClick={() => update(() => onRemove(item.cartItemId), 'Produk berhasil dihapus dari keranjang.')} className="rounded px-1 py-2 text-xs text-[#6e677a] hover:text-red-700 disabled:opacity-40">Hapus</button>
                    </div>
                    <p className="text-right text-sm font-semibold text-[#181322]">{formatPrice(Number(product?.price || 0) * Number(item.quantity))}</p>
                  </div>
                </article>
              )
            })}
          </div>
          <section aria-label="Ringkasan checkout" className="shrink-0 rounded-2xl border border-[#dfd8e8] bg-[#faf9fc] p-4 shadow-sm sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div aria-live="polite" className="min-w-0">
                <p className="text-xs text-[#6e677a]">Total ({quantity} barang dipilih)</p>
                <strong className="mt-1 block break-words text-lg font-semibold tabular-nums text-[#181322]">{formatPrice(total)}</strong>
              </div>
              <button type="button" disabled={updating || !selected.length} onClick={() => onCheckout(selected.map((item) => item.cartItemId))} className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-[#633e9e] px-5 text-sm font-semibold text-white hover:bg-[#4e2d83] disabled:opacity-40 max-[400px]:w-full">Checkout ({quantity})<Icon name="arrowRight" size={16} /></button>
            </div>
          </section>
        </>
      )}
    </div>
  )
}
