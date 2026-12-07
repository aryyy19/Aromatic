import { createContext, useContext, useMemo } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import apiClient from './apiClient'
import toast from 'react-hot-toast'

// Kirim request produk admin dengan parameter dan token yang dibutuhkan.
async function adminProductRequest(path, { data, method = 'GET', params, signal, token } = {}) {
  const response = await apiClient.request({ url: path, data, method, params, signal, headers: { Authorization: `Bearer ${token}` } })
  return response.data
}

// Ambil daftar produk toko dengan filter dari halaman.
async function getProducts(filters = {}, signal) {
  const params = { per_page: 24 }
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== '' && value !== undefined && value !== null) params[key] = value
  })
  const response = await apiClient.get('/products', { params, signal })
  if (!Array.isArray(response.data?.data)) throw new Error('Respons API produk tidak sesuai format.')
  return response.data.data
}

// Ambil detail produk berdasarkan ID atau slug.
async function getProductByIdentifier(identifier, signal) {
  const response = await apiClient.get(`/products/${encodeURIComponent(identifier)}`, { signal })
  if (!response.data?.data || Array.isArray(response.data.data)) throw new Error('Respons API produk tidak sesuai format.')
  return response.data.data
}

// Siapkan kode gender ringkas yang diminta endpoint rekomendasi.
function encodeGenderCode(gender) {
  if (gender === 'female') return 'W'
  if (gender === 'male') return 'M'
  return 'U'
}

// Ringkas data parfum sebelum dikirim untuk rekomendasi perbandingan.
function buildComparePayload(products, preference = 'serbaguna') {
  const compactProducts = products.map((product) => {
    const notes = product.notes ? [product.notes.top, product.notes.heart, product.notes.base].filter(Boolean).join('|').slice(0, 110) : ''
    const description = String(product.description || '').replace(/\s+/g, ' ').trim().slice(0, 90)
    return {
      id: Number(product.id), n: String(product.name || '').slice(0, 80), b: String(product.brand || '').slice(0, 50),
      g: encodeGenderCode(product.target_gender), t: String(product.fragrance_type || '').slice(0, 50), pr: Number(product.price) || 0,
      ...(product.volume_ml ? { v: Number(product.volume_ml) } : {}), ...(notes ? { nt: notes } : {}), ...(description ? { d: description } : {}),
    }
  }).sort((a, b) => a.id - b.id)
  const trimmedPreference = String(preference || 'serbaguna').replace(/\s+/g, ' ').trim().slice(0, 120)
  return { p: compactProducts, u: trimmedPreference || 'serbaguna' }
}

// Baca cache rekomendasi AI selama sesi browser berlangsung.
function readCompareCache(signature) {
  try {
    const stored = window.sessionStorage.getItem('aromatic_ai_compare_cache_v1')
    const entry = (stored ? JSON.parse(stored) : {})[signature]
    return entry?.source === 'gemini' ? entry : null
  } catch {
    return null
  }
}

// Simpan hasil rekomendasi agar permintaan yang sama tidak berulang.
function writeCompareCache(signature, value) {
  try {
    const key = 'aromatic_ai_compare_cache_v1'
    const cache = JSON.parse(window.sessionStorage.getItem(key) || '{}')
    const keys = Object.keys(cache)
    if (keys.length >= 20) delete cache[keys[0]]
    cache[signature] = value
    window.sessionStorage.setItem(key, JSON.stringify(cache))
  } catch {
    // Lewati cache jika storage penuh atau tidak tersedia.
  }
}

// Ambil rekomendasi API atau gunakan hasil Gemini yang tersimpan.
async function getCompareAiRecommendation(products, preference = 'serbaguna', signal) {
  const signature = JSON.stringify(buildComparePayload(products, preference))
  const cached = readCompareCache(signature)
  if (cached) return { ...cached, cached: true }
  const response = await apiClient.post('/compare/recommend', signature, {
    signal,
    headers: { 'Content-Type': 'application/json' },
  })
  if (!response.data?.data) throw new Error(response.data?.message || 'Gagal mendapatkan rekomendasi AI.')
  if (response.data.data.source === 'gemini') writeCompareCache(signature, response.data.data)
  return response.data.data
}

// Ambil statistik admin.
async function getAdminStats(token, signal) {
  return adminProductRequest('/admin/stats', { signal, token })
}

// Ambil daftar produk admin beserta filter dan pagination.
async function getAdminProducts(token, filters = {}, signal) {
  const params = {
    search: filters.search, category_id: filters.categoryId, is_active: filters.isActive,
    low_stock: filters.lowStock ? '1' : undefined, page: filters.page, per_page: filters.perPage || 12,
  }
  return adminProductRequest('/admin/products', { params, signal, token })
}

// Ambil detail produk untuk form admin.
async function getAdminProduct(token, productId, signal) {
  return adminProductRequest(`/admin/products/${productId}`, { signal, token })
}

// Buat deskripsi produk melalui endpoint bantuan admin.
async function generateAdminProductDescription(token, productData, signal) {
  const payload = {
    n: String(productData.name || '').trim().slice(0, 150),
    ...(productData.brand ? { b: String(productData.brand).trim().slice(0, 100) } : {}),
    ...(productData.target_gender ? { g: productData.target_gender } : {}),
    ...(productData.fragrance_type ? { t: String(productData.fragrance_type).trim().slice(0, 100) } : {}),
    ...(productData.volume_ml ? { v: Number(productData.volume_ml) } : {}),
    ...(productData.hint ? { hint: String(productData.hint).trim().slice(0, 120) } : {}),
  }
  return adminProductRequest('/admin/products/generate-description', { data: payload, method: 'POST', signal, token })
}

// Susun form produk termasuk gambar dan galeri untuk API Laravel.
function saveAdminProduct(token, fields, image, productId, galleryOptions = {}) {
  const data = new FormData()
  Object.entries(fields).forEach(([key, value]) => data.append(key, value))
  if (image) data.append('image', image)
  const { clearImage = false, galleryFiles = [], galleryUrls = [], imageUrl = '', retainedGallery = [], syncGallery = false } = galleryOptions
  if (imageUrl) data.append('image_url', imageUrl)
  else if (clearImage) data.append('clear_image', '1')
  if (syncGallery) {
    data.append('sync_gallery', '1')
    retainedGallery.forEach((item) => data.append('retained_gallery[]', item))
  }
  galleryFiles.forEach((file) => data.append('gallery_images[]', file))
  galleryUrls.forEach((url) => data.append('gallery_urls[]', url))
  const path = productId ? `/admin/products/${productId}` : '/admin/products'
  if (productId) data.append('_method', 'PUT')
  return adminProductRequest(path, { data, method: 'POST', token })
}

// Hapus produk admin berdasarkan ID.
function deleteAdminProduct(token, productId) {
  return adminProductRequest(`/admin/products/${productId}`, { method: 'DELETE', token })
}

// Sediakan fungsi produk toko dan produk admin melalui satu context.
const ProductContext = createContext(null)
// eslint-disable-next-line react-refresh/only-export-components
export const useProducts = () => useContext(ProductContext)

export function ProductProvider({ children }) {
  const queryClient = useQueryClient()

  // Simpan produk admin, lalu muat ulang daftar produk yang terkait.
  const saveProduct = useMutation({
    mutationFn: ({ token, fields, image, productId, galleryOptions }) =>
      saveAdminProduct(token, fields, image, productId, galleryOptions),
    onSuccess: () => {
      // Segarkan daftar produk sesudah data backend disimpan.
      queryClient.invalidateQueries({ queryKey: ['adminProducts'] })
      queryClient.invalidateQueries({ queryKey: ['products'] })
      toast.success('Produk berhasil disimpan.')
    },
    onError: (error) => toast.error(error.message || 'Gagal menyimpan produk.'),
  })

  // Hapus produk dan perbarui daftar produk admin.
  const deleteProduct = useMutation({
    mutationFn: ({ token, productId }) => deleteAdminProduct(token, productId),
    onSuccess: () => {
      // Segarkan daftar produk sesudah produk dihapus.
      queryClient.invalidateQueries({ queryKey: ['adminProducts'] })
      queryClient.invalidateQueries({ queryKey: ['products'] })
      toast.success('Produk berhasil dihapus.')
    },
    onError: (error) => toast.error(error.message || 'Gagal menghapus produk.'),
  })

  // Buat deskripsi otomatis dan beri notifikasi hasil request.
  async function generateProductDescription(token, data, signal) {
    try {
      const result = await generateAdminProductDescription(token, data, signal)
      toast.success('Deskripsi produk berhasil dibuat.')
      return result
    } catch (error) {
      toast.error(error.message || 'Gagal membuat deskripsi produk.')
      throw error
    }
  }

  // Kumpulkan fungsi produk toko dan admin yang digunakan halaman.
  const value = useMemo(() => ({
    // Daftar katalog sudah dikelola useQuery pada CatalogProvider.
    getProducts,
    // Halaman detail mengelola cache dan pembatalan request dengan useQuery.
    getProductByIdentifier,
    getAdminProducts: (token, filters = {}, signal) => queryClient.fetchQuery({
      queryKey: ['adminProducts', token, filters],
      queryFn: ({ signal: querySignal }) => getAdminProducts(token, filters, signal || querySignal),
      staleTime: 0,
    }),
    getAdminStats: (token, signal) => queryClient.fetchQuery({
      queryKey: ['adminStats', token],
      queryFn: ({ signal: querySignal }) => getAdminStats(token, signal || querySignal),
      staleTime: 0,
    }),
    getAdminProduct: (token, productId, signal) => queryClient.fetchQuery({
      queryKey: ['adminProduct', token, productId],
      queryFn: ({ signal: querySignal }) => getAdminProduct(token, productId, signal || querySignal),
      staleTime: 0,
    }),
    saveProduct: saveProduct.mutateAsync,
    deleteProduct: deleteProduct.mutateAsync,
    generateProductDescription,
    getCompareAiRecommendation: (products, preference, signal) => queryClient.fetchQuery({
      queryKey: ['compareRecommendation', products.map((product) => product.id), preference],
      queryFn: ({ signal: querySignal }) => getCompareAiRecommendation(products, preference, signal || querySignal),
      staleTime: 5 * 60_000,
    }),
  }), [queryClient, saveProduct, deleteProduct])

  return <ProductContext.Provider value={value}>{children}</ProductContext.Provider>
}
