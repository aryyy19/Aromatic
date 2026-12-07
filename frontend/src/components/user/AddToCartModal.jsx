import { useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import Icon from '../admin/AdminIcon'
import formatPrice from '../admin/formatPrice'
import ProductImage from './catalog/ProductImage'

// Pop-up bersama untuk memilih jumlah sebelum produk dimasukkan ke keranjang.
export default function AddToCartModal({ product, initialQuantity = 1, cartQuantity = 0, error, onConfirm, onClose }) {
  const dialogRef = useRef(null)
  const submittingRef = useRef(false)
  const maxQuantity = Math.max(0, (Number(product.stock) || 0) - cartQuantity)
  const [quantity, setQuantity] = useState(() => Math.max(1, Math.min(initialQuantity, maxQuantity)))
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [requestError, setRequestError] = useState('')
  const selectedQuantity = Math.min(quantity, maxQuantity)

  // Dialog bawaan browser menjaga fokus di dalam pop-up dan mengembalikannya saat ditutup.
  useEffect(() => {
    const dialog = dialogRef.current
    const previousOverflow = document.body.style.overflow
    dialog.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      dialog.close()
      document.body.style.overflow = previousOverflow
    }
  }, [])

  // Konfirmasi satu kali; pop-up tetap terbuka jika request gagal.
  async function handleSubmit(event) {
    event.preventDefault()
    if (submittingRef.current || selectedQuantity < 1) return
    submittingRef.current = true
    setIsSubmitting(true)
    setRequestError('')
    try {
      const result = await onConfirm(product, selectedQuantity)
      if (result === false) {
        setRequestError('Produk belum berhasil ditambahkan. Silakan coba lagi.')
        return
      }
      toast.success('Produk berhasil ditambahkan ke keranjang.')
      onClose()
    } catch (requestFailure) {
      setRequestError(requestFailure.message || 'Gagal menambahkan produk ke keranjang.')
    } finally {
      submittingRef.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="add-to-cart-title"
      aria-modal="true"
      className="m-auto max-h-[90dvh] w-[calc(100%_-_2rem)] max-w-md overflow-y-auto rounded-2xl border border-[#e3d7f3] bg-white p-5 text-[#181322] shadow-xl backdrop:bg-[#181322]/50 sm:p-6"
      onCancel={(event) => {
        event.preventDefault()
        if (!submittingRef.current) onClose()
      }}
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold" id="add-to-cart-title">Tambah ke Keranjang</h2>
        <button aria-label="Tutup pop-up keranjang" className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#f4effa] disabled:opacity-50" disabled={isSubmitting} onClick={onClose} type="button">
          <Icon name="close" size={18} />
        </button>
      </div>

      <div className="my-5 flex items-center gap-4">
        <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-[#eae2f3]">
          <ProductImage product={product} />
        </div>
        <div className="min-w-0">
          <h3 className="font-bold">{product.name}</h3>
          {product.category?.name && <p className="mt-1 text-xs text-[#6e677a]">{product.category.name}</p>}
          <p className="mt-2 text-sm font-bold text-[#633e9e]">{formatPrice(product.price)}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="flex items-center justify-between gap-3 border-t border-[#eae2f3] py-4">
          <div>
            <p className="text-sm font-semibold">Jumlah</p>
            <p className="mt-1 text-xs text-[#6e677a]">Bisa ditambahkan: {maxQuantity}</p>
          </div>
          <div className="flex items-center rounded-xl border border-[#dfd3ef] p-1">
            <button aria-label="Kurangi jumlah" className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-[#f4effa] disabled:opacity-40" disabled={isSubmitting || selectedQuantity <= 1} onClick={() => setQuantity((current) => Math.max(1, current - 1))} type="button">
              <Icon name="minus" size={16} />
            </button>
            <output aria-label="Jumlah produk" aria-live="polite" className="min-w-9 text-center text-sm font-bold">{selectedQuantity}</output>
            <button aria-label="Tambah jumlah" className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-[#f4effa] disabled:opacity-40" disabled={isSubmitting || selectedQuantity >= maxQuantity} onClick={() => setQuantity((current) => Math.min(maxQuantity, current + 1))} type="button">
              <Icon name="plus" size={16} />
            </button>
          </div>
        </div>
        {maxQuantity === 0 && <p className="mb-3 text-sm text-[#9a6700]">Jumlah produk di keranjang sudah mencapai stok yang tersedia.</p>}
        {(error || requestError) && <p className="mb-3 text-sm text-[#b42c47]" role="alert">{error || requestError}</p>}
        <div className="mb-4 flex justify-between gap-3 text-sm">
          <span>Subtotal</span>
          <strong>{formatPrice(Number(product.price) * selectedQuantity)}</strong>
        </div>
        <button className="h-11 w-full rounded-xl bg-[#633e9e] px-4 text-sm font-bold text-white hover:bg-[#4e2d83] disabled:cursor-not-allowed disabled:opacity-50" disabled={isSubmitting || selectedQuantity < 1} type="submit">
          {isSubmitting ? 'Menambahkan...' : 'Tambah ke Keranjang'}
        </button>
      </form>
    </dialog>
  )
}
