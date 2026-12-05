import axios from 'axios'

// URL dasar REST API Laravel (mengikuti environment variable Vite atau default lokal)
const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  'http://127.0.0.1:8000/api'
).replace(/\/$/, '')

// Kunci penyimpanan token autentikasi Sanctum
export const AUTH_TOKEN_KEY = 'perfume_store_auth_token'
export const ADMIN_TOKEN_KEY = 'farfume-admin-token'

// Mengambil token terbaru dari localStorage atau sessionStorage
export function getStoredAuthToken() {
  try {
    return (
      window.localStorage.getItem(AUTH_TOKEN_KEY) ||
      window.sessionStorage.getItem(ADMIN_TOKEN_KEY) ||
      null
    )
  } catch {
    return null
  }
}

// Konfigurasi instance utama Axios sesuai standar modul BAB IV
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})

// Interceptor request untuk menyisipkan token Sanctum terbaru dan mendukung FormData
apiClient.interceptors.request.use((config) => {
  const token = getStoredAuthToken()

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  } else if (config.headers?.Authorization) {
    delete config.headers.Authorization
  }

  // Biarkan browser/Axios menentukan Content-Type & boundary otomatis saat upload FormData
  if (config.data instanceof FormData && config.headers) {
    delete config.headers['Content-Type']
  }

  return config
})

// Helper sederhana untuk mengambil pesan error yang rapi dari respons Laravel atau Axios
export function getApiErrorMessage(error, fallback = 'Terjadi kesalahan pada permintaan.') {
  const responseData = error?.response?.data

  if (responseData?.errors) {
    const firstMessages = Object.values(responseData.errors).flat()
    if (firstMessages.length > 0) {
      return firstMessages.join(' ')
    }
  }

  if (responseData?.message) {
    return responseData.message
  }

  if (error?.code === 'ERR_NETWORK' || !error?.response) {
    return `Tidak dapat terhubung ke server (${API_BASE_URL}). Pastikan backend Laravel berjalan.`
  }

  return error?.message || fallback
}

export default apiClient
