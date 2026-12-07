import { useAuth } from '../../utils/AuthContext'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import { useProducts } from '../../utils/ProductContext'
import { useCategories } from '../../utils/CategoryContext'
import toast from 'react-hot-toast'
import ProductImage from '../../components/shared/ProductImage'
import formatPrice from '../../utils/formatPrice'
import {
  AlertMessage, inputClass, LoadingState, PageHeading, primaryButtonClass, secondaryButtonClass,
} from '../../components/admin/AdminShared'

function ProductEditorForm({ categories, initialProduct, onCancel, onSaved, token }) {
  const productApi = useProducts()
  const [fields, setFields] = useState(() => ({
    name: initialProduct?.name || '',
    brand: initialProduct?.brand || '',
    category_id: String(initialProduct?.category_id || ''),
    target_gender: initialProduct?.target_gender || 'unisex',
    fragrance_type: initialProduct?.fragrance_type || '',
    volume_ml: initialProduct?.volume_ml == null ? '' : String(initialProduct.volume_ml),
    price: initialProduct?.price == null ? '' : String(initialProduct.price),
    stock: String(initialProduct?.stock ?? 0),
    description: initialProduct?.description || '',
    is_active: initialProduct?.is_active ?? true,
  }))
  const [image, setImage] = useState(null)
  const [imagePreview, setImagePreview] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [clearImage, setClearImage] = useState(false)
  const [hint, setHint] = useState('')
  const [aiSource, setAiSource] = useState('')
  const [generating, setGenerating] = useState(false)
  const [saving, setSaving] = useState(false)
  const busyRef = useRef(false)
  const imageInputRef = useRef(null)
  const busy = saving || generating
  const displayedImage = imagePreview || imageUrl.trim() || (clearImage ? '' : initialProduct?.image || '')
  const change = (key, value) => setFields((current) => ({ ...current, [key]: value }))

  useEffect(() => () => { if (imagePreview) URL.revokeObjectURL(imagePreview) }, [imagePreview])

  async function generateDescription() {
    if (busyRef.current) return
    if (!fields.name.trim()) {
      toast.error('Isi nama produk terlebih dahulu.')
      return
    }
    busyRef.current = true
    setGenerating(true)
    try {
      const response = await productApi.generateProductDescription(token, {
        name: fields.name, brand: fields.brand, target_gender: fields.target_gender,
        fragrance_type: fields.fragrance_type,
        volume_ml: fields.volume_ml, hint,
      })
      if (!response?.data?.description) { toast.error('Deskripsi belum tersedia. Silakan coba lagi.'); return }
      change('description', response.data.description)
      setAiSource(response.data.source || 'local')
    } catch {
      // ProductContext sudah menampilkan kegagalan melalui toast.
    } finally { busyRef.current = false; setGenerating(false) }
  }

  function chooseImage(event) {
    const file = event.target.files?.[0]
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 2 * 1024 * 1024) {
      toast.error('Gunakan foto JPG, PNG, atau WebP maksimal 2 MB.')
      event.target.value = ''
      return
    }
    setImage(file)
    setImagePreview(URL.createObjectURL(file))
    setImageUrl('')
    setClearImage(false)
  }

  async function save(event) {
    event.preventDefault()
    if (busyRef.current) return
    if (!fields.name.trim() || !fields.brand.trim() || !fields.fragrance_type.trim() || !fields.description.trim()) {
      toast.error('Lengkapi nama, merek, jenis aroma, dan deskripsi.')
      return
    }
    const url = imageUrl.trim()
    if (!image && url) {
      try {
        if (!['http:', 'https:'].includes(new URL(url).protocol)) throw new Error()
      } catch { toast.error('URL foto harus berupa alamat http:// atau https:// yang valid.'); return }
    }
    busyRef.current = true
    setSaving(true)
    try {
      const result = await productApi.saveProduct({
        token,
        productId: initialProduct?.id,
        fields: { ...fields, name: fields.name.trim(), brand: fields.brand.trim(),
          fragrance_type: fields.fragrance_type.trim(), description: fields.description.trim(),
          is_active: fields.is_active ? '1' : '0' },
        image,
        galleryOptions: { imageUrl: image ? '' : url, clearImage: clearImage && !image && !url },
      })
      onSaved(result?.data, initialProduct ? 'Produk berhasil diperbarui.' : 'Produk berhasil ditambahkan.')
    } catch {
      // ProductContext sudah menampilkan kegagalan melalui toast.
    } finally { busyRef.current = false; setSaving(false) }
  }

  return (
    <form onSubmit={save} onInvalid={(event) => {
      event.preventDefault()
      if (event.target === event.currentTarget.querySelector('input:invalid, select:invalid, textarea:invalid')) {
        toast.error(event.target.validationMessage, { id: 'product-validation' })
        event.target.focus()
      }
    }} className="mx-auto max-w-4xl space-y-6">
      <PageHeading title={initialProduct ? 'Edit Produk' : 'Tambah Produk'} description="Lengkapi informasi parfum, lalu simpan." />
      <fieldset disabled={busy} className="space-y-6">
        <section className="rounded-xl border border-[#e9e4ee] bg-white p-5">
          <h2 className="mb-4 text-base font-semibold text-[#181322]">Informasi produk</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-2 text-sm text-[#6e677a]"><span className="block">Nama produk</span><input name="name" className={inputClass} required maxLength={150} value={fields.name} onChange={(event) => change('name', event.target.value)} /></label>
            <label className="space-y-2 text-sm text-[#6e677a]"><span className="block">Merek</span><input name="brand" className={inputClass} required maxLength={100} value={fields.brand} onChange={(event) => change('brand', event.target.value)} /></label>
            <label className="space-y-2 text-sm text-[#6e677a]"><span className="block">Kategori</span><select name="category_id" className={inputClass} required value={fields.category_id} onChange={(event) => change('category_id', event.target.value)}><option value="">Pilih kategori</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
            <label className="space-y-2 text-sm text-[#6e677a]"><span className="block">Target pengguna</span><select name="target_gender" className={inputClass} value={fields.target_gender} onChange={(event) => change('target_gender', event.target.value)}><option value="male">Pria</option><option value="female">Wanita</option><option value="unisex">Unisex</option></select></label>
            <label className="space-y-2 text-sm text-[#6e677a]"><span className="block">Jenis aroma</span><input name="fragrance_type" className={inputClass} required maxLength={100} placeholder="Contoh: Fresh Spicy, Woody Aromatic" value={fields.fragrance_type} onChange={(event) => change('fragrance_type', event.target.value)} /></label>
            <label className="space-y-2 text-sm text-[#6e677a]"><span className="block">Volume (ml, opsional)</span><input name="volume_ml" className={inputClass} type="number" min={1} max={65535} step={1} value={fields.volume_ml} onChange={(event) => change('volume_ml', event.target.value)} /></label>
          </div>
        </section>
        <section className="rounded-xl border border-[#e9e4ee] bg-white p-5">
          <h2 className="mb-4 text-base font-semibold text-[#181322]">Harga dan stok</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-2 text-sm text-[#6e677a]"><span className="block">Harga (Rp)</span><input name="price" className={inputClass} required type="number" min={0} step="0.01" value={fields.price} onChange={(event) => change('price', event.target.value)} />{fields.price !== '' && <span className="block text-xs">{formatPrice(fields.price)}</span>}</label>
            <label className="space-y-2 text-sm text-[#6e677a]"><span className="block">Stok</span><input name="stock" className={inputClass} required type="number" min={0} step={1} value={fields.stock} onChange={(event) => change('stock', event.target.value)} /></label>
          </div>
          <label className="mt-5 flex items-center gap-3 border-t border-[#e9e4ee] pt-4 text-sm text-[#181322]"><input type="checkbox" className="h-4 w-4 accent-[#633e9e]" checked={fields.is_active} onChange={(event) => change('is_active', event.target.checked)} />Produk aktif dan tampil di katalog</label>
        </section>
        <section className="rounded-xl border border-[#e9e4ee] bg-white p-5">
          <h2 className="text-base font-semibold text-[#181322]">Deskripsi produk</h2>
          <p className="mt-2 text-sm text-[#6e677a]">Gunakan bantuan AI untuk membuat draf, lalu sesuaikan sebelum menyimpan.</p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <input aria-label="Arahan deskripsi AI" className={inputClass} maxLength={120} placeholder="Arahan opsional, misalnya: aroma segar untuk sehari-hari" value={hint} onChange={(event) => setHint(event.target.value)} />
            <button type="button" onClick={generateDescription} className={primaryButtonClass + ' shrink-0'}>{generating ? 'Membuat deskripsi...' : 'Buat deskripsi dengan AI'}</button>
          </div>
          {aiSource && <p role="status" className="mt-3 text-xs text-[#6e677a]">{aiSource === 'gemini' ? 'Draf AI sudah dimasukkan. Periksa dan edit sesuai informasi produk.' : 'AI belum tersedia. Draf dasar sudah dimasukkan dan bisa diedit.'}</p>}
          <label className="mt-4 block text-sm text-[#6e677a]">Deskripsi<textarea name="description" required value={fields.description} onChange={(event) => change('description', event.target.value)} className={inputClass + ' mt-2 min-h-40 py-3 leading-7'} placeholder="Jelaskan karakter parfum berdasarkan informasi produk." /></label>
        </section>
        <section className="rounded-xl border border-[#e9e4ee] bg-white p-5">
          <h2 className="mb-4 text-base font-semibold text-[#181322]">Foto produk</h2>
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="h-28 w-28 shrink-0 overflow-hidden rounded-xl border border-[#e9e4ee]"><ProductImage product={{ name: fields.name, image: displayedImage }} /></div>
            <div className="min-w-0 flex-1 space-y-3">
              <label className="block text-sm text-[#6e677a]">Unggah foto<input ref={imageInputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={chooseImage} className="mt-2 block w-full text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-[#f3edf9] file:px-3 file:py-2 file:text-[#633e9e]" /></label>
              <p className="text-xs text-[#6e677a]">JPG, PNG, atau WebP, maksimal 2 MB.</p>
              <label className="block text-sm text-[#6e677a]">Atau gunakan URL foto<input type="url" maxLength={1000} className={inputClass + ' mt-2'} placeholder="https://..." value={imageUrl} onChange={(event) => { setImageUrl(event.target.value); setImage(null); setImagePreview(''); setClearImage(false); if (imageInputRef.current) imageInputRef.current.value = '' }} /></label>
              {displayedImage && <button type="button" onClick={() => { setImage(null); setImagePreview(''); setImageUrl(''); setClearImage(true); if (imageInputRef.current) imageInputRef.current.value = '' }} className="rounded py-1 text-xs text-[#b42c47]">Hapus foto</button>}
            </div>
          </div>
        </section>
      </fieldset>
      <div className="flex justify-end gap-3 border-t border-[#e9e4ee] pt-5">
        <button type="button" disabled={busy} onClick={onCancel} className={secondaryButtonClass}>Batal</button>
        <button type="submit" disabled={busy || !categories.length} className={primaryButtonClass}>{saving ? 'Menyimpan...' : 'Simpan Produk'}</button>
      </div>
    </form>
  )
}
export default function ProductFormPage() {
  const { token } = useAuth()
  const { id: productId } = useParams()
  const product = useLocation().state?.product
  const initialProduct = product && String(product.id) === productId ? product : null
  const navigate = useNavigate()
  const onCancel = () => navigate('/admin/products')
  const onSaved = (_, notice) => navigate('/admin/products', { state: { notice } })
  const categoryApi = useCategories()
  const productApi = useProducts()
  const [categories, setCategories] = useState([])
  const [loadedProduct, setLoadedProduct] = useState(initialProduct)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    const needsProductFetch =
      Boolean(productId) &&
      (!initialProduct || String(initialProduct.id) !== String(productId))

    Promise.all([
      categoryApi.loadAdminCategories(token, controller.signal),
      needsProductFetch
        ? productApi.getAdminProduct(token, productId, controller.signal)
        : Promise.resolve(null),
    ])
      .then(([catRes, prodRes]) => {
        if (controller.signal.aborted) return
        setCategories(Array.isArray(catRes?.data) ? catRes.data : [])
        if (prodRes?.data) {
          setLoadedProduct(prodRes.data)
        } else if (initialProduct) {
          setLoadedProduct(initialProduct)
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted && error.name !== 'AbortError') {
          setLoadError(error.message)
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      })

    return () => controller.abort()
  }, [categoryApi, initialProduct, productApi, productId, token])

  if (isLoading) {
    return <LoadingState label="Menyiapkan halaman produk…" />
  }

  if (loadError) {
    return (
      <div className="space-y-4">
        <AlertMessage>{loadError}</AlertMessage>
      </div>
    )
  }

  return (
    <ProductEditorForm
      categories={categories}
      initialProduct={loadedProduct}
      key={loadedProduct?.id || 'new'}
      onCancel={onCancel}
      onSaved={onSaved}
      token={token}
    />
  )
}
