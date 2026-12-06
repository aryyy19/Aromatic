import axios from 'axios'

// Buat satu client agar alamat API dan header konsisten di seluruh aplikasi.
const apiClient = axios.create({
  baseURL: (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api').replace(/\/$/, ''),
  headers: { Accept: 'application/json' },
})

// Ambil token saat request dikirim supaya perubahan sesi selalu digunakan.
apiClient.interceptors.request.use((config) => {
  config.headers = config.headers || {}
  try {
    const token =
      window.localStorage.getItem('perfume_store_auth_token') ||
      window.sessionStorage.getItem('farfume-admin-token')

    if (token) config.headers.Authorization = `Bearer ${token}`
    else delete config.headers.Authorization
  } catch {
    delete config.headers.Authorization
  }

  return config
})

// Samakan pesan error Axios dengan pesan validasi dari Laravel.
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Pembatalan request bukan kegagalan koneksi ke backend.
    if (axios.isCancel(error)) return Promise.reject(error)

    if (error.response) {
      const payload = error.response.data || {}
      const validationMessage = Object.values(payload.errors || {}).flat().join(' ')
      error.message = validationMessage || payload.message || error.message
      error.fieldErrors = payload.errors || {}
      error.status = error.response.status
    } else if (error.request) {
      error.message = `Tidak dapat terhubung ke API (${apiClient.defaults.baseURL}). Pastikan backend Laravel berjalan.`
    }

    return Promise.reject(error)
  },
)

export default apiClient
