import { useCallback, useEffect, useState } from 'react'
import {
  getCurrentUser,
  loginAccount,
  logoutAccount,
  registerAccount,
} from '../services/authApi'

export const AUTH_TOKEN_KEY = 'perfume_store_auth_token'
export const AUTH_USER_KEY = 'perfume_store_auth_user'
export const ADMIN_TOKEN_KEY = 'farfume-admin-token'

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

export function persistAuthSession(token, user) {
  try {
    window.localStorage.setItem(AUTH_TOKEN_KEY, token)
    window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user))

    if (user?.role === 'admin') {
      window.sessionStorage.setItem(ADMIN_TOKEN_KEY, token)
    } else {
      window.sessionStorage.removeItem(ADMIN_TOKEN_KEY)
    }
  } catch {
    // Ignore storage errors
  }
}

export function clearAuthSession() {
  try {
    window.localStorage.removeItem(AUTH_TOKEN_KEY)
    window.localStorage.removeItem(AUTH_USER_KEY)
    window.sessionStorage.removeItem(ADMIN_TOKEN_KEY)
  } catch {
    // Ignore storage errors
  }
}

export default function useAuth() {
  const [token, setToken] = useState(readInitialToken)
  const [user, setUser] = useState(() => (readInitialToken() ? readStoredUser() : null))
  const [isCheckingAuth, setIsCheckingAuth] = useState(() => Boolean(readInitialToken()))

  useEffect(() => {
    if (!token) return undefined

    const controller = new AbortController()

    Promise.resolve().then(async () => {
      if (controller.signal.aborted) return

      try {
        const payload = await getCurrentUser(token, controller.signal)
        if (controller.signal.aborted) return

        const verifiedUser = payload.user || null
        if (verifiedUser) {
          persistAuthSession(token, verifiedUser)
          setUser(verifiedUser)
        }
      } catch (error) {
        if (controller.signal.aborted) return
        if (error.status === 401 || error.status === 403) {
          clearAuthSession()
          setToken(null)
          setUser(null)
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsCheckingAuth(false)
        }
      }
    })

    return () => controller.abort()
  }, [token])

  const login = useCallback(async ({ email, password }) => {
    const result = await loginAccount({ email, password })

    persistAuthSession(result.token, result.user)
    setToken(result.token)
    setUser(result.user)
    setIsCheckingAuth(false)

    return result.user
  }, [])

  const register = useCallback(async ({ name, email, password }) => {
    const result = await registerAccount({
      name,
      email,
      password,
    })

    if (result.token) {
      logoutAccount(result.token).catch(() => {})
    }

    return result.user
  }, [])

  const logout = useCallback(async () => {
    if (token) {
      try {
        await logoutAccount(token)
      } catch {
        // Clear local session even if API logout fails
      }
    }

    clearAuthSession()
    setToken(null)
    setUser(null)
    setIsCheckingAuth(false)
  }, [token])

  const syncFromStorage = useCallback(() => {
    const nextToken = readInitialToken()
    setToken(nextToken)
    setUser(nextToken ? readStoredUser() : null)
  }, [])

  return {
    isAuthenticated: Boolean(token && user),
    isCheckingAuth,
    login,
    logout,
    register,
    syncFromStorage,
    token,
    user,
  }
}
