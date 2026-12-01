import { useState } from 'react'
import {
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
} from '../AdminShared'

export default function ProductForm({
  categories,
  isSaving,
  onClose,
  onSave,
  product,
}) {
  const [isActive, setIsActive] = useState(product?.is_active ?? true)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    const formData = new FormData(event.currentTarget)
    const image = formData.get('image')
    const fields = Object.fromEntries(formData.entries())
    delete fields.image
    fields.is_active = isActive ? '1' : '0'

    try {
      await onSave(fields, image?.size ? image : null)
    } catch (saveError) {
      setError(saveError.message)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#211b16]/45 p-0 sm:items-center sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSaving) onClose()
      }}
    >
      <section
        aria-labelledby="product-form-title"
        aria-modal="true"
        className="max-h-[94vh] w-full max-w-[760px] overflow-y-auto rounded-t-2xl bg-[#fffdf9] p-5 shadow-xl sm:rounded-2xl sm:p-7"
        role="dialog"
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h2
              className="m-0 font-serif text-2xl font-normal text-[#2c241e]"
              id="product-form-title"
            >
              {product ? 'Ubah produk' : 'Tambah produk'}
            </h2>
            <p className="mb-0 mt-2 text-sm text-[#675a4e]">
              Isi informasi yang akan digunakan pada katalog.
            </p>
          </div>
          <button
            aria-label="Tutup form"
            className="min-h-10 rounded-lg px-3 text-sm text-[#675a4e] hover:bg-[#f8f2ec]"
            onClick={onClose}
            type="button"
          >
            Tutup
          </button>
        </div>

        {error && (
          <p
            className="mb-5 rounded-lg border border-[#e5b7ad] bg-[#fff4f1] px-4 py-3 text-sm text-[#8b3429]"
            role="alert"
          >
            {error}
          </p>
        )}

        <form className="grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
          <label className="text-sm text-[#40372f]">
            Nama produk
            <input
              className={`${inputClass} mt-2`}
              defaultValue={product?.name || ''}
              maxLength={150}
              name="name"
              required
            />
          </label>
          <label className="text-sm text-[#40372f]">
            Brand
            <input
              className={`${inputClass} mt-2`}
              defaultValue={product?.brand || ''}
              maxLength={100}
              name="brand"
              required
            />
          </label>
          <label className="text-sm text-[#40372f]">
            Kategori
            <select
              className={`${inputClass} mt-2`}
              defaultValue={product?.category_id || ''}
              name="category_id"
              required
            >
              <option disabled value="">Pilih kategori</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm text-[#40372f]">
            Target pengguna
            <select
              className={`${inputClass} mt-2`}
              defaultValue={product?.target_gender || 'unisex'}
              name="target_gender"
              required
            >
              <option value="male">Pria</option>
              <option value="female">Wanita</option>
              <option value="unisex">Unisex</option>
            </select>
          </label>
          <label className="text-sm text-[#40372f]">
            Karakter aroma
            <input
              className={`${inputClass} mt-2`}
              defaultValue={product?.fragrance_type || ''}
              maxLength={100}
              name="fragrance_type"
              required
            />
          </label>
          <label className="text-sm text-[#40372f]">
            Volume (ml)
            <input
              className={`${inputClass} mt-2`}
              defaultValue={product?.volume_ml || ''}
              min="1"
              name="volume_ml"
              type="number"
            />
          </label>
          <label className="text-sm text-[#40372f]">
            Harga (Rp)
            <input
              className={`${inputClass} mt-2`}
              defaultValue={product?.price || ''}
              min="0"
              name="price"
              required
              step="1"
              type="number"
            />
          </label>
          <label className="text-sm text-[#40372f]">
            Stok
            <input
              className={`${inputClass} mt-2`}
              defaultValue={product?.stock ?? 0}
              min="0"
              name="stock"
              required
              step="1"
              type="number"
            />
          </label>
          <label className="text-sm text-[#40372f] sm:col-span-2">
            Deskripsi
            <textarea
              className="mt-2 min-h-24 w-full rounded-lg border border-[#ded5ca] bg-white px-3 py-3 text-sm text-[#332820] outline-none transition-colors focus:border-[#a45a32]"
              defaultValue={product?.description || ''}
              name="description"
              required
            />
          </label>

          <div className="sm:col-span-2">
            <label className="block text-sm text-[#40372f]" htmlFor="product-image">
              Foto produk
            </label>
            <div className="mt-2 flex flex-col gap-3 rounded-xl border border-dashed border-[#d9cfc3] bg-[#faf7f2] p-4 sm:flex-row sm:items-center">
              {product?.image ? (
                <img
                  alt=""
                  className="h-16 w-16 rounded-lg object-cover"
                  src={product.image}
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-[#f1e9df] text-xs text-[#81766c]">
                  Kosong
                </div>
              )}
              <div>
                <input
                  accept="image/jpeg,image/png,image/webp"
                  className="max-w-full text-sm text-[#675a4e] file:mr-3 file:min-h-9 file:rounded-lg file:border-0 file:bg-white file:px-3 file:text-sm file:text-[#675a4e]"
                  id="product-image"
                  name="image"
                  type="file"
                />
                <p className="mb-0 mt-1 text-xs text-[#81766c]">
                  JPG, PNG, atau WEBP, maksimal 2 MB. Opsional.
                </p>
              </div>
            </div>
          </div>

          <label className="flex min-h-11 items-center gap-3 text-sm text-[#40372f] sm:col-span-2">
            <input
              checked={isActive}
              className="h-4 w-4 accent-[#8b4926]"
              onChange={(event) => setIsActive(event.target.checked)}
              type="checkbox"
            />
            Tampilkan produk di katalog
          </label>

          <div className="flex justify-end gap-2 border-t border-[#eee7de] pt-4 sm:col-span-2">
            <button
              className={secondaryButtonClass}
              disabled={isSaving}
              onClick={onClose}
              type="button"
            >
              Batal
            </button>
            <button className={primaryButtonClass} disabled={isSaving} type="submit">
              {isSaving ? 'Menyimpan…' : 'Simpan produk'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
