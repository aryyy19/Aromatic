import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import apiClient, { ADMIN_TOKEN_KEY, AUTH_TOKEN_KEY } from './apiClient'

const AUTH_USER_KEY = 'perfume_store_auth_user'

function readStoredUser() {
  try {
    const raw = window.localStorage.getItem(AUTH_USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function readInitialToken() {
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

function persistAuthSession(token, user) {
  try {
    window.localStorage.setItem(AUTH_TOKEN_KEY, token)
    window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user))

    if (user?.role === 'admin') {
      window.sessionStorage.setItem(ADMIN_TOKEN_KEY, token)
    } else {
      window.sessionStorage.removeItem(ADMIN_TOKEN_KEY)
    }
  } catch {
    // Abaikan error kuota penyimpanan browser
  }
}

function clearAuthSession() {
  try {
    window.localStorage.removeItem(AUTH_TOKEN_KEY)
    window.localStorage.removeItem(AUTH_USER_KEY)
    window.sessionStorage.removeItem(ADMIN_TOKEN_KEY)
  } catch {
    // Abaikan error penyimpanan browser
  }
}

// Membuat Context autentikasi
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const queryClient = useQueryClient()
  const [token, setToken] = useState(readInitialToken)
  const [user, setUser] = useState(() => (readInitialToken() ? readStoredUser() : null))
  const [isCheckingAuth, setIsCheckingAuth] = useState(() => Boolean(readInitialToken()))

  // Memeriksa validitas sesi token saat aplikasi dimuat atau token berubah
  useEffect(() => {
    if (!token) return undefined

    const controller = new AbortController()

    apiClient
      .get('/user', { signal: controller.signal })
      .then((response) => {
        if (controller.signal.aborted) return

        const verifiedUser = response.data?.user || null
        if (verifiedUser) {
          persistAuthSession(token, verifiedUser)
          setUser(verifiedUser)
        }
      })
      .catch((error) => {
        if (controller.signal.aborted || error?.code === 'ERR_CANCELED') return
        const status = error?.response?.status
        if (status === 401 || status === 403) {
          clearAuthSession()
          setToken(null)
          setUser(null)
          queryClient.clear()
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsCheckingAuth(false)
        }
      })

    return () => controller.abort()
  }, [queryClient, token])

  // Login pengguna atau admin melalui REST API Sanctum
  const login = useCallback(
    async ({ email, password }) => {
      const response = await apiClient.post('/login', { email, password })
      const { token: nextToken, user: nextUser } = response.data

      // Bersihkan cache query akun sebelumnya agar data tidak tercampur
      queryClient.clear()
      persistAuthSession(nextToken, nextUser)
      setToken(nextToken)
      setUser(nextUser)
      setIsCheckingAuth(false)

      return nextUser
    },
    [queryClient],
  )

  // Registrasi pengguna baru tanpa langsung login otomatis
  const register = useCallback(async ({ name, email, password }) => {
    const response = await apiClient.post('/register', { name, email, password })
    const { token: tempToken, user: createdUser } = response.data

    if (tempToken) {
      apiClient
        .post('/logout', null, {
          headers: { Authorization: `Bearer ${tempToken}` },
        })
        .catch(() => {})
    }

    return createdUser
  }, [])

  // Logout dan bersihkan token serta seluruh cache React Query
  const logout = useCallback(async () => {
    if (token) {
      try {
        await apiClient.post('/logout')
      } catch {
        // Tetap bersihkan sesi lokal meskipun request logout gagal
      }
    }

    clearAuthSession()
    setToken(null)
    setUser(null)
    setIsCheckingAuth(false)
    queryClient.clear()
  }, [queryClient, token])

  const value = {
    isAdmin: Boolean(token && user?.role === 'admin'),
    isAuthenticated: Boolean(token && user),
    isCheckingAuth,
    login,
    logout,
    register,
    token,
    user,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// Hook untuk mengakses AuthContext dari komponen manapun
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext)
