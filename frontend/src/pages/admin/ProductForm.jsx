import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import Icon from '../../components/shared/Icon'
import { getApiErrorMessage } from '../../utils/apiClient'
import { useCategories } from '../../utils/CategoryContext'
import { useProducts } from '../../utils/ProductContext'
import {
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
} from '../../components/admin/AdminShared'

export default function ProductForm({
  onClose,
  onSuccess,
  product,
}) {
  const { adminCategories: categories } = useCategories()
  const { addProduct, updateProduct } = useProducts()

  // State formData sederhana sesuai pola modul BAB IV
  const [formData, setFormData] = useState({
    name: product?.name || '',
    brand: product?.brand || '',
    category_id: product?.category_id ? String(product.category_id) : '',
    target_gender: product?.target_gender || 'unisex',
    fragrance_type: product?.fragrance_type || '',
    volume_ml: product?.volume_ml ?? '',
    price: product?.price ?? '',
    stock: product?.stock ?? 0,
    description: product?.description || '',
    is_active: product?.is_active ?? true,
    image: null,
  })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const [mainImagePreview, setMainImagePreview] = useState('')
  const [retainedGallery, setRetainedGallery] = useState(() =>
    Array.isArray(product?.gallery) ? product.gallery : [],
  )
  const [newGalleryItems, setNewGalleryItems] = useState([])

  useEffect(() => {
    return () => {
      if (mainImagePreview) URL.revokeObjectURL(mainImagePreview)
      newGalleryItems.forEach((item) => {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl)
      })
    }
  }, [mainImagePreview, newGalleryItems])

  // Menangani perubahan input teks, select, checkbox, dan file gambar utama
  function handleChange(event) {
    const { name, type, value, checked, files } = event.target

    if (name === 'image') {
      const file = files?.[0] || null
      if (mainImagePreview) {
        URL.revokeObjectURL(mainImagePreview)
      }
      setMainImagePreview(file ? URL.createObjectURL(file) : '')
      setFormData((prev) => ({ ...prev, image: file }))
      return
    }

    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  function handleGalleryFilesChange(event) {
    const selected = Array.from(event.target.files || [])
    if (selected.length === 0) return

    const remainingSlots = Math.max(
      0,
      10 - (retainedGallery.length + newGalleryItems.length),
    )
    const filesToAdd = selected.slice(0, remainingSlots).map((file, idx) => ({
      id: `${Date.now()}-${idx}-${file.name}`,
      file,
      previewUrl: URL.createObjectURL(file),
    }))

    setNewGalleryItems((prev) => [...prev, ...filesToAdd])
    event.target.value = ''
  }

  function removeRetainedPhoto(url) {
    setRetainedGallery((prev) => prev.filter((item) => item !== url))
  }

  function removeNewGalleryPhoto(id) {
    setNewGalleryItems((prev) => {
      const target = prev.find((item) => item.id === id)
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl)
      return prev.filter((item) => item.id !== id)
    })
  }

  // Mengirim FormData ke API dan menangani validasi Laravel (422)
  async function handleSubmit(event) {
    event.preventDefault()
    setErrors({})
    setFormError('')
    setIsSaving(true)

    const payload = new FormData()
    payload.append('name', formData.name)
    payload.append('brand', formData.brand)
    payload.append('category_id', formData.category_id)
    payload.append('target_gender', formData.target_gender)
    payload.append('fragrance_type', formData.fragrance_type)
    payload.append('volume_ml', formData.volume_ml ?? '')
    payload.append('price', formData.price)
    payload.append('stock', formData.stock)
    payload.append('description', formData.description)
    payload.append('is_active', formData.is_active ? '1' : '0')

    // Hanya kirim field image jika user memilih file baru
    if (formData.image instanceof File) {
      payload.append('image', formData.image)
    }

    if (product) {
      payload.append('sync_gallery', '1')
      retainedGallery.forEach((item) => {
        payload.append('retained_gallery[]', item)
      })
    }

    newGalleryItems.forEach((item) => {
      payload.append('gallery_images[]', item.file)
    })

    try {
      if (product) {
        await updateProduct(product.id, payload)
        toast.success('Produk berhasil diperbarui!')
      } else {
        await addProduct(payload)
        toast.success('Produk berhasil disimpan!')
      }

      if (onSuccess) onSuccess(Boolean(product))
      onClose()
    } catch (error) {
      if (error?.response?.status === 422) {
        setErrors(error.response.data.errors || {})
        toast.error('Periksa kembali data yang dimasukkan.')
      } else {
        const message = getApiErrorMessage(error, 'Gagal menyimpan produk.')
        setFormError(message)
        toast.error(message)
      }
    } finally {
      setIsSaving(false)
    }
  }

  const displayedMainImage = mainImagePreview || product?.image || ''
  const totalGalleryCount = retainedGallery.length + newGalleryItems.length

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#181322]/45 p-0 sm:items-center sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSaving) onClose()
      }}
    >
      <section
        aria-labelledby="product-form-title"
        aria-modal="true"
        className="max-h-[94vh] w-full max-w-[780px] overflow-y-auto rounded-t-2xl bg-white p-5 shadow-xl sm:rounded-2xl sm:p-7"
        role="dialog"
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h2
              className="m-0 text-2xl font-semibold tracking-tight text-[#181322]"
              id="product-form-title"
            >
              {product ? 'Ubah produk & galeri' : 'Tambah produk baru'}
            </h2>
            <p className="mb-0 mt-1 text-sm text-[#6e677a]">
              Lengkapi detail parfum, foto utama, dan galeri multi-foto untuk katalog.
            </p>
          </div>
          <button
            aria-label="Tutup form"
            className="min-h-10 rounded-lg px-3 text-sm text-[#6e677a] hover:bg-[#f4effa]"
            onClick={onClose}
            type="button"
          >
            Tutup
          </button>
        </div>

        {formError && (
          <p
            className="mb-5 rounded-lg border border-[#f1c4cd] bg-[#fdf2f4] px-4 py-3 text-sm text-[#b42c47]"
            role="alert"
          >
            {formError}
          </p>
        )}

        <form className="grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
          <label className="text-sm text-[#181322]">
            Nama produk
            <input
              className={`${inputClass} mt-2 ${errors.name ? 'border-[#d64560]' : ''}`}
              maxLength={150}
              name="name"
              onChange={handleChange}
              required
              value={formData.name}
            />
            {errors.name?.[0] && (
              <span className="mt-1 block text-xs text-[#b42c47]">{errors.name[0]}</span>
            )}
          </label>
          <label className="text-sm text-[#181322]">
            Brand
            <input
              className={`${inputClass} mt-2 ${errors.brand ? 'border-[#d64560]' : ''}`}
              maxLength={100}
              name="brand"
              onChange={handleChange}
              required
              value={formData.brand}
            />
            {errors.brand?.[0] && (
              <span className="mt-1 block text-xs text-[#b42c47]">{errors.brand[0]}</span>
            )}
          </label>
          <label className="text-sm text-[#181322]">
            Kategori
            <select
              className={`${inputClass} mt-2 ${errors.category_id ? 'border-[#d64560]' : ''}`}
              name="category_id"
              onChange={handleChange}
              required
              value={formData.category_id}
            >
              <option disabled value="">
                Pilih kategori
              </option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            {errors.category_id?.[0] && (
              <span className="mt-1 block text-xs text-[#b42c47]">
                {errors.category_id[0]}
              </span>
            )}
          </label>
          <label className="text-sm text-[#181322]">
            Target pengguna
            <select
              className={`${inputClass} mt-2 ${errors.target_gender ? 'border-[#d64560]' : ''}`}
              name="target_gender"
              onChange={handleChange}
              required
              value={formData.target_gender}
            >
              <option value="male">Pria</option>
              <option value="female">Wanita</option>
              <option value="unisex">Unisex</option>
            </select>
            {errors.target_gender?.[0] && (
              <span className="mt-1 block text-xs text-[#b42c47]">
                {errors.target_gender[0]}
              </span>
            )}
          </label>
          <label className="text-sm text-[#181322]">
            Karakter aroma
            <input
              className={`${inputClass} mt-2 ${errors.fragrance_type ? 'border-[#d64560]' : ''}`}
              maxLength={100}
              name="fragrance_type"
              onChange={handleChange}
              required
              value={formData.fragrance_type}
            />
            {errors.fragrance_type?.[0] && (
              <span className="mt-1 block text-xs text-[#b42c47]">
                {errors.fragrance_type[0]}
              </span>
            )}
          </label>
          <label className="text-sm text-[#181322]">
            Volume (ml)
            <input
              className={`${inputClass} mt-2 ${errors.volume_ml ? 'border-[#d64560]' : ''}`}
              min="1"
              name="volume_ml"
              onChange={handleChange}
              type="number"
              value={formData.volume_ml}
            />
            {errors.volume_ml?.[0] && (
              <span className="mt-1 block text-xs text-[#b42c47]">
                {errors.volume_ml[0]}
              </span>
            )}
          </label>
          <label className="text-sm text-[#181322]">
            Harga (Rp)
            <input
              className={`${inputClass} mt-2 ${errors.price ? 'border-[#d64560]' : ''}`}
              min="0"
              name="price"
              onChange={handleChange}
              required
              step="1"
              type="number"
              value={formData.price}
            />
            {errors.price?.[0] && (
              <span className="mt-1 block text-xs text-[#b42c47]">{errors.price[0]}</span>
            )}
          </label>
          <label className="text-sm text-[#181322]">
            Stok
            <input
              className={`${inputClass} mt-2 ${errors.stock ? 'border-[#d64560]' : ''}`}
              min="0"
              name="stock"
              onChange={handleChange}
              required
              step="1"
              type="number"
              value={formData.stock}
            />
            {errors.stock?.[0] && (
              <span className="mt-1 block text-xs text-[#b42c47]">{errors.stock[0]}</span>
            )}
          </label>
          <label className="text-sm text-[#181322] sm:col-span-2">
            Deskripsi
            <textarea
              className={`mt-2 min-h-24 w-full rounded-lg border bg-white px-3 py-3 text-sm text-[#181322] outline-none transition-colors focus:border-[#633e9e] ${
                errors.description ? 'border-[#d64560]' : 'border-[#eae2f3]'
              }`}
              name="description"
              onChange={handleChange}
              required
              value={formData.description}
            />
            {errors.description?.[0] && (
              <span className="mt-1 block text-xs text-[#b42c47]">
                {errors.description[0]}
              </span>
            )}
          </label>

          {/* Main Photo Upload */}
          <div className="sm:col-span-2">
            <label
              className="block text-sm font-semibold text-[#181322]"
              htmlFor="product-image"
            >
              Foto utama produk
            </label>
            <div className="mt-2 flex flex-col gap-3 rounded-xl border border-dashed border-[#dfd3ef] bg-[#faf7fd] p-4 sm:flex-row sm:items-center">
              {displayedMainImage ? (
                <img
                  alt="Preview foto utama"
                  className="h-20 w-20 shrink-0 rounded-xl object-cover shadow-xs"
                  src={displayedMainImage}
                />
              ) : (
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-[#f3edf9] text-xs text-[#6e677a]">
                  Kosong
                </div>
              )}
              <div className="min-w-0">
                <input
                  accept="image/jpeg,image/png,image/webp"
                  className="max-w-full text-sm text-[#6e677a] file:mr-3 file:min-h-9 file:rounded-lg file:border-0 file:bg-white file:px-3 file:text-sm file:font-semibold file:text-[#633e9e]"
                  id="product-image"
                  name="image"
                  onChange={handleChange}
                  type="file"
                />
                <p className="mb-0 mt-1 text-xs text-[#6e677a]">
                  JPG, PNG, atau WEBP, maksimal 2 MB. Digunakan sebagai gambar sampul utama.
                </p>
                {errors.image?.[0] && (
                  <p className="mb-0 mt-1 text-xs text-[#b42c47]">{errors.image[0]}</p>
                )}
              </div>
            </div>
          </div>

          {/* Multi-photo Product Gallery */}
          <div className="sm:col-span-2">
            <div className="flex items-center justify-between">
              <label
                className="block text-sm font-semibold text-[#181322]"
                htmlFor="product-gallery"
              >
                Galeri produk ({totalGalleryCount}/10 foto)
              </label>
              <span className="text-xs text-[#6e677a]">
                Tampil di carousel detail produk
              </span>
            </div>

            <div className="mt-2 rounded-xl border border-[#eae2f3] bg-[#fcfbfe] p-4">
              {(retainedGallery.length > 0 || newGalleryItems.length > 0) && (
                <div className="mb-4 grid grid-cols-3 gap-2.5 sm:grid-cols-5">
                  {retainedGallery.map((url, idx) => (
                    <div
                      className="group relative aspect-square overflow-hidden rounded-xl border border-[#e3d7f3] bg-white"
                      key={`saved-${url}-${idx}`}
                    >
                      <img
                        alt={`Galeri ${idx + 1}`}
                        className="h-full w-full object-cover"
                        src={url}
                      />
                      <button
                        aria-label={`Hapus foto galeri ${idx + 1}`}
                        className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#181322]/80 text-white transition-colors hover:bg-[#c93b55]"
                        onClick={() => removeRetainedPhoto(url)}
                        type="button"
                      >
                        <Icon name="close" size={12} strokeWidth={2.4} />
                      </button>
                    </div>
                  ))}

                  {newGalleryItems.map((item, idx) => (
                    <div
                      className="group relative aspect-square overflow-hidden rounded-xl border-2 border-[#633e9e] bg-white"
                      key={item.id}
                    >
                      <img
                        alt={`Foto baru ${idx + 1}`}
                        className="h-full w-full object-cover"
                        src={item.previewUrl}
                      />
                      <span className="absolute bottom-1 left-1 rounded bg-[#633e9e] px-1.5 py-0.5 text-[9px] font-bold text-white uppercase">
                        Baru
                      </span>
                      <button
                        aria-label={`Batalkan foto baru ${idx + 1}`}
                        className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#181322]/80 text-white transition-colors hover:bg-[#c93b55]"
                        onClick={() => removeNewGalleryPhoto(item.id)}
                        type="button"
                      >
                        <Icon name="close" size={12} strokeWidth={2.4} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <input
                accept="image/jpeg,image/png,image/webp"
                className="max-w-full text-sm text-[#6e677a] file:mr-3 file:min-h-9 file:rounded-lg file:border file:border-[#e3d7f3] file:bg-white file:px-3 file:text-sm file:font-semibold file:text-[#633e9e]"
                disabled={totalGalleryCount >= 10}
                id="product-gallery"
                multiple
                name="gallery_images"
                onChange={handleGalleryFilesChange}
                type="file"
              />
              <p className="mb-0 mt-1.5 text-xs text-[#6e677a]">
                Pilih satu atau beberapa foto sekaligus untuk melengkapi galeri produk.
              </p>
              {errors.gallery_images?.[0] && (
                <p className="mb-0 mt-1 text-xs text-[#b42c47]">
                  {errors.gallery_images[0]}
                </p>
              )}
            </div>
          </div>

          <label className="flex min-h-11 items-center gap-3 text-sm text-[#181322] sm:col-span-2">
            <input
              checked={formData.is_active}
              className="h-4 w-4 accent-[#633e9e]"
              name="is_active"
              onChange={handleChange}
              type="checkbox"
            />
            Tampilkan produk di katalog
          </label>

          <div className="flex justify-end gap-2 border-t border-[#eae2f3] pt-4 sm:col-span-2">
            <button
              className={secondaryButtonClass}
              disabled={isSaving}
              onClick={onClose}
              type="button"
            >
              Batal
            </button>
            <button
              className={primaryButtonClass}
              disabled={isSaving}
              type="submit"
            >
              {isSaving ? 'Menyimpan…' : 'Simpan produk'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
