import { useEffect, useState } from 'react'
import { useProducts } from '../../utils/ProductContext'
import { useCategories } from '../../utils/CategoryContext'
import toast from 'react-hot-toast'
import Icon from '../../components/admin/AdminIcon'
import formatPrice from '../../components/admin/formatPrice'
import {
  AlertMessage,
  inputClass,
  LoadingState,
  primaryButtonClass,
  secondaryButtonClass,
} from '../../components/admin/AdminShared'

const GENDER_LABELS = {
  male: 'PRIA',
  female: 'WANITA',
  unisex: 'UNISEX',
}

// Fungsi ProductEditorForm menangani satu langkah pada fitur terkait.
function ProductEditorForm({
  categories,
  initialProduct,
  onCancel,
  onSaved,
  token,
}) {
  const productApi = useProducts()
  const [name, setName] = useState(initialProduct?.name || '')
  const [brand, setBrand] = useState(initialProduct?.brand || '')
  const [categoryId, setCategoryId] = useState(
    initialProduct?.category_id ? String(initialProduct.category_id) : '',
  )
  const [targetGender, setTargetGender] = useState(
    initialProduct?.target_gender || 'unisex',
  )
  const [fragranceType, setFragranceType] = useState(
    initialProduct?.fragrance_type || '',
  )
  const [volumeMl, setVolumeMl] = useState(
    initialProduct?.volume_ml ? String(initialProduct.volume_ml) : '',
  )
  const [price, setPrice] = useState(
    initialProduct?.price !== undefined && initialProduct?.price !== null
      ? String(Math.round(Number(initialProduct.price)))
      : '',
  )
  const [stock, setStock] = useState(
    initialProduct?.stock !== undefined && initialProduct?.stock !== null
      ? String(initialProduct.stock)
      : '10',
  )
  const [description, setDescription] = useState(
    initialProduct?.description || '',
  )
  const [isActive, setIsActive] = useState(initialProduct?.is_active ?? true)

  const [mainImageFile, setMainImageFile] = useState(null)
  const [mainImagePreview, setMainImagePreview] = useState('')
  const [mainImageUrl, setMainImageUrl] = useState(() =>
    initialProduct?.image && /^https?:\/\//i.test(initialProduct.image)
      ? initialProduct.image
      : '',
  )
  const [clearMainImage, setClearMainImage] = useState(false)
  const [failedPreviewSrc, setFailedPreviewSrc] = useState('')
  const [retainedGallery, setRetainedGallery] = useState(() =>
    Array.isArray(initialProduct?.gallery) ? initialProduct.gallery : [],
  )
  const [newGalleryItems, setNewGalleryItems] = useState([])
  const [galleryUrlInput, setGalleryUrlInput] = useState('')
  const [newGalleryUrls, setNewGalleryUrls] = useState([])
  const [galleryUrlError, setGalleryUrlError] = useState('')

  const [aiHint, setAiHint] = useState('')
  const [isGeneratingAi, setIsGeneratingAi] = useState(false)
  const [aiMeta, setAiMeta] = useState(null)
  const [aiError, setAiError] = useState('')

  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

  useEffect(() => {
    return () => {
      if (mainImagePreview) URL.revokeObjectURL(mainImagePreview)
      newGalleryItems.forEach((item) => {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl)
      })
    }
  }, [mainImagePreview, newGalleryItems])

  // Fungsi handleMainImageChange menangani satu langkah pada fitur terkait.
function handleMainImageChange(event) {
    const file = event.target.files?.[0] || null
    if (mainImagePreview) URL.revokeObjectURL(mainImagePreview)
    setMainImageFile(file)
    setMainImagePreview(file ? URL.createObjectURL(file) : '')
    if (file) {
      setMainImageUrl('')
      setClearMainImage(false)
      setFailedPreviewSrc('')
    }
  }

  // Fungsi handleMainImageUrlChange menangani satu langkah pada fitur terkait.
function handleMainImageUrlChange(value) {
    setMainImageUrl(value)
    setFailedPreviewSrc('')
    if (value.trim()) {
      if (mainImagePreview) URL.revokeObjectURL(mainImagePreview)
      setMainImageFile(null)
      setMainImagePreview('')
      setClearMainImage(false)
    }
  }

  // Fungsi handleClearMainImage menangani satu langkah pada fitur terkait.
function handleClearMainImage() {
    if (mainImagePreview) URL.revokeObjectURL(mainImagePreview)
    setMainImageFile(null)
    setMainImagePreview('')
    setMainImageUrl('')
    setClearMainImage(true)
    setFailedPreviewSrc('')
  }

  // Fungsi handleGalleryFilesChange menangani satu langkah pada fitur terkait.
function handleGalleryFilesChange(event) {
    const selected = Array.from(event.target.files || [])
    if (selected.length === 0) return

    const remainingSlots = Math.max(
      0,
      10 - (retainedGallery.length + newGalleryUrls.length + newGalleryItems.length),
    )
    const filesToAdd = selected.slice(0, remainingSlots).map((file, idx) => ({
      id: `${Date.now()}-${idx}-${file.name}`,
      file,
      previewUrl: URL.createObjectURL(file),
    }))

    setNewGalleryItems((prev) => [...prev, ...filesToAdd])
    event.target.value = ''
  }

  // Fungsi handleAddGalleryUrl menangani satu langkah pada fitur terkait.
function handleAddGalleryUrl() {
    const trimmed = galleryUrlInput.trim()
    setGalleryUrlError('')

    if (!trimmed) {
      return
    }

    let parsedUrl
    try {
      parsedUrl = new URL(trimmed)
    } catch {
      setGalleryUrlError('URL gambar tidak valid. Awali dengan https:// atau http://')
      return
    }

    if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
      setGalleryUrlError('Gunakan protokol http:// atau https:// untuk URL gambar.')
      return
    }

    if (totalGalleryCount >= 10) {
      setGalleryUrlError('Maksimal 10 foto galeri per produk.')
      return
    }

    if (retainedGallery.includes(trimmed) || newGalleryUrls.includes(trimmed)) {
      setGalleryUrlError('URL gambar ini sudah ada di galeri produk.')
      return
    }

    setNewGalleryUrls((prev) => [...prev, trimmed])
    setGalleryUrlInput('')
  }

  // Fungsi removeRetainedPhoto menangani satu langkah pada fitur terkait.
function removeRetainedPhoto(url) {
    setRetainedGallery((prev) => prev.filter((item) => item !== url))
  }

  // Fungsi removeNewGalleryUrl menangani satu langkah pada fitur terkait.
function removeNewGalleryUrl(url) {
    setNewGalleryUrls((prev) => prev.filter((item) => item !== url))
  }

  // Fungsi removeNewGalleryPhoto menangani satu langkah pada fitur terkait.
function removeNewGalleryPhoto(id) {
    setNewGalleryItems((prev) => {
      const target = prev.find((item) => item.id === id)
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl)
      return prev.filter((item) => item.id !== id)
    })
  }

  // Fungsi handleGenerateAiDescription menangani satu langkah pada fitur terkait.
async function handleGenerateAiDescription() {
    if (!name.trim()) {
      setAiError('Isi Nama Produk terlebih dahulu agar AI dapat membuat deskripsi.')
      return
    }

    setAiError('')
    setIsGeneratingAi(true)

    try {
      const response = await productApi.generateProductDescription(token, {
        name,
        brand,
        target_gender: targetGender,
        fragrance_type: fragranceType,
        volume_ml: volumeMl,
        hint: aiHint,
      })

      if (response?.data?.description) {
        setDescription(response.data.description)
        setAiMeta(response.data)
      }
    } catch (requestError) {
      setAiError(requestError.message)
      toast.error(requestError.message)
    } finally {
      setIsGeneratingAi(false)
    }
  }

  // Fungsi handleSubmit menangani satu langkah pada fitur terkait.
async function handleSubmit(event) {
    event.preventDefault()
    setSaveError('')
    setIsSaving(true)

    const fields = {
      name: name.trim(),
      brand: brand.trim(),
      category_id: categoryId,
      target_gender: targetGender,
      fragrance_type: fragranceType.trim(),
      description: description.trim(),
      price,
      stock,
      is_active: isActive ? '1' : '0',
    }

    if (volumeMl) {
      fields.volume_ml = volumeMl
    }

    const trimmedMainUrl = mainImageUrl.trim()
    if (!mainImageFile && trimmedMainUrl) {
      try {
        const parsed = new URL(trimmedMainUrl)
        if (!['http:', 'https:'].includes(parsed.protocol)) {
          setSaveError('URL foto utama harus menggunakan protokol http:// atau https://.')
          setIsSaving(false)
          return
        }
      } catch {
        setSaveError('Format URL foto utama tidak valid.')
        setIsSaving(false)
        return
      }
    }

    try {
      const result = await productApi.saveProduct({
        token,
        fields,
        image: mainImageFile,
        productId: initialProduct?.id,
        galleryOptions: {
          clearImage: clearMainImage && !mainImageFile && !trimmedMainUrl,
          galleryFiles: newGalleryItems.map((item) => item.file),
          galleryUrls: newGalleryUrls,
          imageUrl: mainImageFile ? '' : trimmedMainUrl,
          retainedGallery,
          syncGallery: Boolean(initialProduct),
        },
      })
      onSaved(
        result?.data,
        initialProduct
          ? 'Produk berhasil diperbarui.'
          : 'Produk baru berhasil ditambahkan.',
      )
    } catch (error) {
      setSaveError(error.message)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } finally {
      setIsSaving(false)
    }
  }

  const displayedMainImage =
    mainImagePreview ||
    mainImageUrl.trim() ||
    (clearMainImage ? '' : initialProduct?.image || '')
  const totalGalleryCount =
    retainedGallery.length + newGalleryUrls.length + newGalleryItems.length
  const numericStock = Number(stock) || 0

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      {/* Sticky Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eae2f3] pb-5">
        <div className="flex items-center gap-3">
          <button
            className="inline-flex h-10 items-center gap-2 rounded-full border border-[#eae2f3] bg-white px-4 text-xs font-bold text-[#181322] transition-colors hover:bg-[#f4effa]"
            onClick={onCancel}
            type="button"
          >
            <Icon name="arrowLeft" size={16} />
            <span>Kembali</span>
          </button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-[#181322] sm:text-2xl">
                {initialProduct ? 'Edit Produk' : 'Tambah Produk Baru'}
              </h1>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  isActive
                    ? 'bg-[#edf4ec] text-[#365b3d]'
                    : 'bg-[#f4effa] text-[#6e677a]'
                }`}
              >
                {isActive ? 'Aktif' : 'Tersembunyi'}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-[#6e677a]">
              {initialProduct
                ? `Memperbarui "${initialProduct.name}"`
                : 'Lengkapi detail parfum, deskripsi AI, harga, dan galeri foto'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            className={secondaryButtonClass}
            disabled={isSaving}
            onClick={onCancel}
            type="button"
          >
            Batal
          </button>
          <button
            className={primaryButtonClass}
            disabled={isSaving}
            type="submit"
          >
            <Icon name="check" size={16} />
            <span>{isSaving ? 'Menyimpan…' : 'Simpan Produk'}</span>
          </button>
        </div>
      </div>

      {saveError && <AlertMessage>{saveError}</AlertMessage>}

      {/* 2-Column E-Commerce Seller Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.45fr_1fr] lg:items-start">
        {/* Left Main Column */}
        <div className="space-y-6">
          {/* Card 1: Informasi Dasar */}
          <section className="rounded-2xl border border-[#eae2f3] bg-white p-5 sm:p-6">
            <h2 className="border-b border-[#f2ecf9] pb-3 text-sm font-extrabold tracking-wider text-[#181322] uppercase">
              Informasi Dasar Produk
            </h2>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="text-xs font-bold tracking-wide text-[#3d344c] uppercase sm:col-span-2">
                Nama Produk
                <input
                  className={`${inputClass} mt-1.5 font-normal`}
                  maxLength={150}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Velvet Noir Eau de Parfum"
                  required
                  value={name}
                />
              </label>

              <label className="text-xs font-bold tracking-wide text-[#3d344c] uppercase">
                Brand
                <input
                  className={`${inputClass} mt-1.5 font-normal`}
                  maxLength={100}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder="Contoh: Dior, Chanel, Aromatic"
                  required
                  value={brand}
                />
              </label>

              <label className="text-xs font-bold tracking-wide text-[#3d344c] uppercase">
                Kategori
                <select
                  className={`${inputClass} mt-1.5 font-normal`}
                  onChange={(e) => setCategoryId(e.target.value)}
                  required
                  value={categoryId}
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
              </label>

              <div className="grid gap-4 sm:col-span-2 sm:grid-cols-3">
                <label className="text-xs font-bold tracking-wide text-[#3d344c] uppercase">
                  Target Pengguna
                  <select
                    className={`${inputClass} mt-1.5 font-normal`}
                    onChange={(e) => setTargetGender(e.target.value)}
                    required
                    value={targetGender}
                  >
                    <option value="male">Pria</option>
                    <option value="female">Wanita</option>
                    <option value="unisex">Unisex</option>
                  </select>
                </label>

                <label className="text-xs font-bold tracking-wide text-[#3d344c] uppercase">
                  Karakter Aroma
                  <input
                    className={`${inputClass} mt-1.5 font-normal`}
                    maxLength={100}
                    onChange={(e) => setFragranceType(e.target.value)}
                    placeholder="Contoh: Fresh Spicy"
                    required
                    value={fragranceType}
                  />
                </label>

                <label className="text-xs font-bold tracking-wide text-[#3d344c] uppercase">
                  Volume (ml)
                  <input
                    className={`${inputClass} mt-1.5 font-normal`}
                    min="1"
                    onChange={(e) => setVolumeMl(e.target.value)}
                    placeholder="100"
                    type="number"
                    value={volumeMl}
                  />
                </label>
              </div>
            </div>
          </section>

          {/* Card 2: Deskripsi Produk + Rekomendasi AI */}
          <section className="rounded-2xl border border-[#eae2f3] bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f2ecf9] pb-3">
              <div>
                <h2 className="text-sm font-extrabold tracking-wider text-[#181322] uppercase">
                  Deskripsi Produk
                </h2>
                <p className="mt-0.5 text-xs text-[#6e677a]">
                  Tulis deskripsi manual atau gunakan AI Gemini untuk membuat draf otomatis.
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#f3edf9] px-2.5 py-1 text-[11px] font-bold text-[#633e9e]">
                <Icon name="sparkles" size={12} />
                <span>AI Deskripsi</span>
              </span>
            </div>

            {/* AI Recommendation Helper Box */}
            <div className="mt-4 rounded-2xl border border-[#e3d5f5] bg-gradient-to-br from-[#faf8fd] to-[#f3ebfb] p-4">
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <input
                  aria-label="Kata kunci nuansa aroma untuk AI"
                  className="h-10 min-w-0 flex-1 rounded-xl border border-[#dfd2ef] bg-white px-3.5 text-xs text-[#181322] placeholder-[#8c839b] outline-none focus:border-[#633e9e]"
                  maxLength={120}
                  onChange={(e) => setAiHint(e.target.value)}
                  placeholder="Kata kunci opsional, misal: elegan untuk malam hari, tahan lama"
                  type="text"
                  value={aiHint}
                />
                <button
                  className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#6b43a8] px-4 text-xs font-bold tracking-wide text-white uppercase shadow-xs transition-colors hover:bg-[#57348f] disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={isGeneratingAi}
                  onClick={handleGenerateAiDescription}
                  type="button"
                >
                  <Icon name="sparkles" size={14} />
                  <span>
                    {isGeneratingAi
                      ? 'Membuat…'
                      : 'Rekomendasi Deskripsi AI'}
                  </span>
                </button>
              </div>

              {aiError && (
                <p
                  className="mt-2.5 rounded-lg bg-[#fdf2f4] px-3 py-2 text-xs font-semibold text-[#b42c47]"
                  role="alert"
                >
                  {aiError}
                </p>
              )}

              {aiMeta && (
                <p className="mt-2 text-[11px] font-medium text-[#633e9e]">
                  {aiMeta.source === 'gemini'
                    ? `Dibuat oleh Gemini AI (${aiMeta.model})${
                        aiMeta.cached
                          ? ' · Cache (0 token)'
                          : aiMeta.token_usage?.total_tokens
                            ? ` · ${aiMeta.token_usage.total_tokens} token`
                            : ''
                      }`
                    : `Mode lokal (${aiMeta.fallback_reason || 'GEMINI_API_KEY belum aktif'})`}
                </p>
              )}
            </div>

            <label className="mt-4 block text-xs font-bold tracking-wide text-[#3d344c] uppercase">
              Isi Deskripsi
              <textarea
                className="mt-1.5 min-h-36 w-full rounded-xl border border-[#eae2f3] bg-white px-3.5 py-3 text-sm font-normal leading-relaxed text-[#181322] outline-none transition-colors focus:border-[#633e9e]"
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Jelaskan karakter aroma, kesan pemakaian, dan ketahanan parfum..."
                required
                value={description}
              />
            </label>
            <p className="mt-1.5 text-right text-[11px] text-[#8c839b]">
              {description.length} karakter
            </p>
          </section>

          {/* Card 3: Media & Galeri Produk */}
          <section className="rounded-2xl border border-[#eae2f3] bg-white p-5 sm:p-6">
            <h2 className="border-b border-[#f2ecf9] pb-3 text-sm font-extrabold tracking-wider text-[#181322] uppercase">
              Media & Galeri Produk
            </h2>

            {/* Main Cover Photo */}
            <div className="mt-4">
              <div className="flex items-center justify-between gap-2">
                <label
                  className="block text-xs font-bold tracking-wide text-[#3d344c] uppercase"
                  htmlFor="product-image-page"
                >
                  Foto Utama Produk
                </label>
                {displayedMainImage && (
                  <button
                    className="text-xs font-semibold text-[#b42c47] hover:underline"
                    onClick={handleClearMainImage}
                    type="button"
                  >
                    Hapus foto
                  </button>
                )}
              </div>
              <div className="mt-2 flex flex-col gap-4 rounded-2xl border border-dashed border-[#dfd3ef] bg-[#faf7fd] p-4 sm:flex-row sm:items-start">
                {displayedMainImage && failedPreviewSrc !== displayedMainImage ? (
                  <img
                    alt="Pratinjau foto utama"
                    className="h-24 w-24 shrink-0 rounded-xl object-cover shadow-xs"
                    onError={() => setFailedPreviewSrc(displayedMainImage)}
                    referrerPolicy="no-referrer"
                    src={displayedMainImage}
                  />
                ) : (
                  <div className="flex h-24 w-24 shrink-0 flex-col items-center justify-center gap-1 rounded-xl bg-[#f3edf9] px-2 text-center text-[11px] text-[#6e677a]">
                    <Icon name="image" size={20} />
                    <span>
                      {displayedMainImage && failedPreviewSrc === displayedMainImage
                        ? 'Gagal muat'
                        : 'Kosong'}
                    </span>
                  </div>
                )}
                <div className="min-w-0 flex-1 space-y-3">
                  <div>
                    <input
                      accept="image/jpeg,image/png,image/webp"
                      className="max-w-full text-sm text-[#6e677a] file:mr-3 file:min-h-9 file:rounded-lg file:border file:border-[#e3d7f3] file:bg-white file:px-3 file:text-xs file:font-bold file:text-[#633e9e]"
                      id="product-image-page"
                      onChange={handleMainImageChange}
                      type="file"
                    />
                    <p className="mb-0 mt-1 text-xs text-[#6e677a]">
                      Unggah JPG, PNG, atau WEBP (maks. 2 MB), atau tempel URL gambar eksternal di bawah.
                    </p>
                  </div>

                  <div>
                    <label
                      className="block text-[11px] font-bold tracking-wide text-[#3d344c] uppercase"
                      htmlFor="product-image-url"
                    >
                      URL Gambar Eksternal
                    </label>
                    <input
                      className={`${inputClass} mt-1 text-xs font-normal`}
                      id="product-image-url"
                      onChange={(e) => handleMainImageUrlChange(e.target.value)}
                      placeholder="https://images.unsplash.com/photo-..."
                      type="url"
                      value={mainImageUrl}
                    />
                    {displayedMainImage && failedPreviewSrc === displayedMainImage && (
                      <p className="mt-1 text-xs font-medium text-[#b42c47]">
                        URL gambar gagal dimuat di browser. Pastikan tautan mengarah langsung ke file gambar publik.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Multi-photo Gallery */}
            <div className="mt-5">
              <div className="flex items-center justify-between">
                <label
                  className="block text-xs font-bold tracking-wide text-[#3d344c] uppercase"
                  htmlFor="product-gallery-page"
                >
                  Galeri Tambahan ({totalGalleryCount}/10 Foto)
                </label>
                <span className="text-xs text-[#6e677a]">
                  Tampil di carousel detail produk
                </span>
              </div>

              <div className="mt-2 rounded-2xl border border-[#eae2f3] bg-[#fcfbfe] p-4">
                {(retainedGallery.length > 0 ||
                  newGalleryUrls.length > 0 ||
                  newGalleryItems.length > 0) && (
                  <div className="mb-4 grid grid-cols-3 gap-3 sm:grid-cols-5">
                    {retainedGallery.map((url, idx) => (
                      <div
                        className="group relative aspect-square overflow-hidden rounded-xl border border-[#e3d7f3] bg-white"
                        key={`saved-${url}-${idx}`}
                      >
                        <img
                          alt={`Galeri ${idx + 1}`}
                          className="h-full w-full object-cover"
                          referrerPolicy="no-referrer"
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

                    {newGalleryUrls.map((url, idx) => (
                      <div
                        className="group relative aspect-square overflow-hidden rounded-xl border-2 border-[#633e9e] bg-white"
                        key={`url-${url}`}
                      >
                        <img
                          alt={`URL galeri baru ${idx + 1}`}
                          className="h-full w-full object-cover"
                          referrerPolicy="no-referrer"
                          src={url}
                        />
                        <span className="absolute bottom-1 left-1 rounded bg-[#633e9e] px-1.5 py-0.5 text-[9px] font-bold text-white uppercase">
                          URL
                        </span>
                        <button
                          aria-label={`Hapus URL galeri ${idx + 1}`}
                          className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#181322]/80 text-white transition-colors hover:bg-[#c93b55]"
                          onClick={() => removeNewGalleryUrl(url)}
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

                <div className="space-y-3">
                  <input
                    accept="image/jpeg,image/png,image/webp"
                    className="max-w-full text-sm text-[#6e677a] file:mr-3 file:min-h-9 file:rounded-lg file:border file:border-[#e3d7f3] file:bg-white file:px-3 file:text-xs file:font-bold file:text-[#633e9e]"
                    disabled={totalGalleryCount >= 10}
                    id="product-gallery-page"
                    multiple
                    onChange={handleGalleryFilesChange}
                    type="file"
                  />

                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      aria-label="URL foto galeri eksternal"
                      className={`${inputClass} flex-1 text-xs font-normal`}
                      disabled={totalGalleryCount >= 10}
                      onChange={(e) => {
                        setGalleryUrlInput(e.target.value)
                        if (galleryUrlError) setGalleryUrlError('')
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          handleAddGalleryUrl()
                        }
                      }}
                      placeholder="Tambahkan URL foto galeri (https://...)"
                      type="url"
                      value={galleryUrlInput}
                    />
                    <button
                      className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#e3d7f3] bg-white px-4 text-xs font-bold text-[#633e9e] transition-colors hover:bg-[#f4effa] disabled:opacity-50"
                      disabled={totalGalleryCount >= 10 || !galleryUrlInput.trim()}
                      onClick={handleAddGalleryUrl}
                      type="button"
                    >
                      <Icon name="plus" size={14} />
                      <span>Tambah URL</span>
                    </button>
                  </div>

                  {galleryUrlError && (
                    <p className="text-xs font-medium text-[#b42c47]" role="alert">
                      {galleryUrlError}
                    </p>
                  )}

                  <p className="mb-0 text-xs text-[#6e677a]">
                    Unggah file dari perangkat atau tambahkan URL gambar eksternal (maks. 10 foto total).
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Right Sidebar Column */}
        <div className="space-y-6 lg:sticky lg:top-6">
          {/* Card 4: Harga & Inventaris */}
          <section className="rounded-2xl border border-[#eae2f3] bg-white p-5">
            <h2 className="border-b border-[#f2ecf9] pb-3 text-sm font-extrabold tracking-wider text-[#181322] uppercase">
              Harga & Inventaris
            </h2>

            <div className="mt-4 space-y-4">
              <label className="block text-xs font-bold tracking-wide text-[#3d344c] uppercase">
                Harga Jual (Rp)
                <input
                  className={`${inputClass} mt-1.5 font-normal`}
                  min="0"
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="1500000"
                  required
                  step="1"
                  type="number"
                  value={price}
                />
                {price !== '' && (
                  <span className="mt-1.5 block text-xs font-extrabold normal-case text-[#633e9e]">
                    Tampil di toko: {formatPrice(price)}
                  </span>
                )}
              </label>

              <label className="block text-xs font-bold tracking-wide text-[#3d344c] uppercase">
                Jumlah Stok
                <div className="mt-1.5 flex items-center gap-2.5">
                  <input
                    className={`${inputClass} font-normal`}
                    min="0"
                    onChange={(e) => setStock(e.target.value)}
                    required
                    step="1"
                    type="number"
                    value={stock}
                  />
                  <span
                    className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-bold normal-case ${
                      numericStock <= 0
                        ? 'bg-[#fdf2f4] text-[#b42c47]'
                        : numericStock <= 5
                          ? 'bg-[#fff7e6] text-[#9a6700]'
                          : 'bg-[#eefaf1] text-[#24663b]'
                    }`}
                  >
                    {numericStock <= 0
                      ? 'Habis'
                      : numericStock <= 5
                        ? 'Menipis'
                        : 'Tersedia'}
                  </span>
                </div>
              </label>
            </div>
          </section>

          {/* Card 5: Visibilitas */}
          <section className="rounded-2xl border border-[#eae2f3] bg-white p-5">
            <h2 className="border-b border-[#f2ecf9] pb-3 text-sm font-extrabold tracking-wider text-[#181322] uppercase">
              Status Publikasi
            </h2>
            <label className="mt-4 flex cursor-pointer items-start gap-3">
              <input
                checked={isActive}
                className="mt-0.5 h-4 w-4 accent-[#633e9e]"
                onChange={(e) => setIsActive(e.target.checked)}
                type="checkbox"
              />
              <span>
                <strong className="block text-sm text-[#181322]">
                  Tampilkan produk di katalog
                </strong>
                <span className="mt-0.5 block text-xs text-[#6e677a]">
                  Nonaktifkan jika produk sedang disiapkan dan belum ingin dilihat pembeli.
                </span>
              </span>
            </label>
          </section>

          {/* Card 6: Pratinjau Kartu Toko */}
          <section className="rounded-2xl border border-[#eae2f3] bg-[#fcfbfe] p-5">
            <h2 className="text-xs font-extrabold tracking-wider text-[#6e677a] uppercase">
              Pratinjau di Katalog
            </h2>

            <div className="mt-3 max-w-[220px] rounded-2xl border border-[#efeaf5] bg-white p-3 shadow-xs">
              <div className="aspect-square w-full overflow-hidden rounded-xl bg-[#f5f0fa]">
                {displayedMainImage ? (
                  <img
                    alt=""
                    className="h-full w-full object-cover"
                    src={displayedMainImage}
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-[#8c839b]">
                    Foto Produk
                  </div>
                )}
              </div>
              <p className="mt-2.5 truncate text-sm font-bold text-[#181322]">
                {name.trim() || 'Nama Parfum'}
              </p>
              <p className="mt-0.5 text-[10px] font-semibold tracking-wider text-[#7c7488] uppercase">
                {GENDER_LABELS[targetGender] || 'UNISEX'}
              </p>
              <p className="mt-2 text-sm font-extrabold text-[#181322]">
                {price !== '' ? formatPrice(price) : 'Rp 0'}
              </p>
            </div>
          </section>

          {/* Bottom Save Buttons (Mobile & Desktop) */}
          <div className="flex gap-2.5">
            <button
              className={`${secondaryButtonClass} flex-1`}
              disabled={isSaving}
              onClick={onCancel}
              type="button"
            >
              Batal
            </button>
            <button
              className={`${primaryButtonClass} flex-[1.4]`}
              disabled={isSaving}
              type="submit"
            >
              {isSaving ? 'Menyimpan…' : 'Simpan Produk'}
            </button>
          </div>
        </div>
      </div>
    </form>
  )
}

export default function ProductFormPage({
  initialProduct = null,
  onCancel,
  onSaved,
  productId = null,
  token,
}) {
  const categoryApi = useCategories()
  const productApi = useProducts()
  const [categories, setCategories] = useState([])
  const [loadedProduct, setLoadedProduct] = useState(initialProduct)
  const [isLoading, setIsLoading] = useState(
    Boolean(productId && !initialProduct) || true,
  )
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
        <button
          className={secondaryButtonClass}
          onClick={onCancel}
          type="button"
        >
          ← Kembali
        </button>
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
