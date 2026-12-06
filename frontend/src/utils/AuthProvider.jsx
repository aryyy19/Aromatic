import { useCallback, useEffect, useState } from 'react'
import apiClient from './apiClient'
import { AuthContext, clearAuthSession, persistAuthSession, readInitialToken, readStoredUser } from './AuthContext'

// Kirim request autentikasi dan kembalikan payload dari Laravel.
async function authRequest(path, { data, method = 'GET', signal, token } = {}) {
  const response = await apiClient.request({
    url: path,
    method,
    data,
    signal,
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  })
  return response.data
}

// Provider sesi user yang menghubungkan fungsi login dan API autentikasi.
export function AuthProvider({ children }) {
  const [token, setToken] = useState(readInitialToken)
  const [user, setUser] = useState(() => (readInitialToken() ? readStoredUser() : null))
  const [isCheckingAuth, setIsCheckingAuth] = useState(() => Boolean(readInitialToken()))

  // Verifikasi token yang tersimpan saat aplikasi dimuat.
  useEffect(() => {
    if (!token) return undefined
    const controller = new AbortController()
    authRequest('/user', { signal: controller.signal, token }).then((payload) => {
      if (controller.signal.aborted) return
      const verifiedUser = payload.user || null
      if (verifiedUser) { persistAuthSession(token, verifiedUser); setUser(verifiedUser) }
    }).catch((error) => {
      if (controller.signal.aborted) return
      if (error.status === 401 || error.status === 403) { clearAuthSession(); setToken(null); setUser(null) }
    }).finally(() => { if (!controller.signal.aborted) setIsCheckingAuth(false) })
    return () => controller.abort()
  }, [token])

  // Masuk lalu simpan token dan data user dari API.
  const login = useCallback(async ({ email, password }) => {
    const result = await authRequest('/login', { data: { email, password }, method: 'POST' })
    persistAuthSession(result.token, result.user); setToken(result.token); setUser(result.user); setIsCheckingAuth(false)
    return result.user
  }, [])

  // Daftarkan akun; backend mengakhiri sesi token yang dibuat saat registrasi.
  const register = useCallback(async ({ name, email, password }) => {
    const result = await authRequest('/register', { data: { name, email, password }, method: 'POST' })
    if (result.token) authRequest('/logout', { method: 'POST', token: result.token }).catch(() => {})
    return result.user
  }, [])

  // Akhiri sesi backend dan bersihkan data lokal.
  const logout = useCallback(async () => {
    if (token) { try { await authRequest('/logout', { method: 'POST', token }) } catch { /* Bersihkan sesi lokal meski request gagal. */ } }
    clearAuthSession(); setToken(null); setUser(null); setIsCheckingAuth(false)
  }, [token])

  // Muat sesi terbaru setelah storage berubah.
  const syncFromStorage = useCallback(() => { const nextToken = readInitialToken(); setToken(nextToken); setUser(nextToken ? readStoredUser() : null) }, [])
  const value = { isAuthenticated: Boolean(token && user), isCheckingAuth, login, logout, register, syncFromStorage, token, user }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
