import { createContext, useContext } from 'react'

export const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export const AUTH_TOKEN_KEY = 'perfume_store_auth_token'
export const AUTH_USER_KEY = 'perfume_store_auth_user'
export const ADMIN_TOKEN_KEY = 'farfume-admin-token'

export function readStoredUser() {
  try {
    const raw = window.localStorage.getItem(AUTH_USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function readInitialToken() {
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
