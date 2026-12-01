import { useCallback, useEffect, useState } from 'react'
import {
  getCurrentUser,
  loginAccount,
  logoutAccount,
  registerAccount,
} from '../api/authApi'
import {
  AuthContext,
  clearAuthSession,
  persistAuthSession,
  readInitialToken,
  readStoredUser,
} from './authState'

export function AuthProvider({ children }) {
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

  const value = {
    isAuthenticated: Boolean(token && user),
    isCheckingAuth,
    login,
    logout,
    register,
    syncFromStorage,
    token,
    user,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
