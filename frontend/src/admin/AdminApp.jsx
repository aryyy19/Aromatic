import { useEffect, useRef, useState } from 'react'
import AdminLayout from './AdminLayout'
import AdminLogin from './AdminLogin'
import { adminRequest } from './adminApi'
import { clearAuthSession, persistAuthSession } from '../hooks/useAuth'
import AdminOverview from './pages/AdminOverview'
import CategoryManagement from './pages/CategoryManagement'
import OrderManagement from './pages/OrderManagement'
import ProductManagement from './pages/ProductManagement'

const TOKEN_KEY = 'farfume-admin-token'

export default function AdminApp({ onAuthSync }) {
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY))
  const initialToken = useRef(token)
  const [user, setUser] = useState(null)
  const [authState, setAuthState] = useState(token ? 'checking' : 'anonymous')
  const [authError, setAuthError] = useState('')
  const [activePage, setActivePage] = useState('overview')

  useEffect(() => {
    if (!token || token !== initialToken.current) return undefined

    let isMounted = true

    adminRequest('/user', { token })
      .then(({ user: currentUser }) => {
        if (!isMounted) return
        if (currentUser.role !== 'admin') {
          throw new Error('Akun ini tidak memiliki akses admin.')
        }

        persistAuthSession(token, currentUser)
        setUser(currentUser)
        setAuthState('authenticated')
        onAuthSync?.()
      })
      .catch((error) => {
        if (!isMounted) return
        clearAuthSession()
        setToken(null)
        setUser(null)
        setAuthError(error.message)
        setAuthState('anonymous')
        onAuthSync?.()
      })

    return () => {
      isMounted = false
    }
  }, [onAuthSync, token])

  async function handleLogin(email, password) {
    const result = await adminRequest('/login', {
      body: { email, password },
      method: 'POST',
    })

    if (result.user?.role !== 'admin') {
      throw new Error('Akun ini tidak memiliki akses admin.')
    }

    persistAuthSession(result.token, result.user)
    setToken(result.token)
    setUser(result.user)
    setAuthError('')
    setAuthState('authenticated')
    onAuthSync?.()
  }

  async function handleLogout() {
    try {
      await adminRequest('/logout', { method: 'POST', token })
    } catch (error) {
      setAuthError(`Sesi lokal diakhiri, tetapi logout API gagal: ${error.message}`)
    } finally {
      clearAuthSession()
      setToken(null)
      setUser(null)
      setAuthState('anonymous')
      onAuthSync?.()
    }
  }

  if (authState === 'checking') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f7f4ef] text-sm text-[#675a4e]">
        Memeriksa sesi admin…
      </div>
    )
  }

  if (authState !== 'authenticated') {
    return <AdminLogin error={authError} onLogin={handleLogin} />
  }

  let page
  if (activePage === 'products') {
    page = <ProductManagement token={token} />
  } else if (activePage === 'categories') {
    page = <CategoryManagement token={token} />
  } else if (activePage === 'orders') {
    page = <OrderManagement token={token} />
  } else {
    page = <AdminOverview onNavigate={setActivePage} token={token} />
  }

  return (
    <AdminLayout
      activePage={activePage}
      onLogout={handleLogout}
      onNavigate={setActivePage}
      user={user}
    >
      {page}
    </AdminLayout>
  )
}
