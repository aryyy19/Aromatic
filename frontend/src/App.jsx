import { useCallback, useEffect, useState } from 'react'
import StoreLayout from './layouts/StoreLayout'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import CartDrawer from './components/CartDrawer'
import ProductDetailModal from './components/ProductDetailModal'
import ProfileSidebar from './components/ProfileSidebar'
import useAuth from './hooks/useAuth'
import useCatalog from './hooks/useCatalog'
import AdminApp from './admin/AdminApp'

const WISHLIST_STORAGE_KEY = 'perfume_store_wishlist'
const CART_STORAGE_KEY = 'perfume_store_cart'

function normalizePathname(pathname) {
  return pathname.replace(/\/+$/, '') || '/'
}

function readStoredJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function App() {
  const [pathname, setPathname] = useState(() =>
    normalizePathname(window.location.pathname),
  )
  const auth = useAuth()

  useEffect(() => {
    function handlePopState() {
      setPathname(normalizePathname(window.location.pathname))
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const navigate = useCallback((nextPath) => {
    const normalized = normalizePathname(nextPath)
    if (normalizePathname(window.location.pathname) !== normalized) {
      window.history.pushState({}, '', normalized)
    }
    setPathname(normalized)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  if (pathname === '/admin') {
    if (auth.isCheckingAuth) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#fcf8f2] text-sm text-[#675a4e]">
          Memeriksa sesi…
        </div>
      )
    }

    if (!auth.isAuthenticated) {
      return (
        <LoginPage
          auth={auth}
          initialMode="login"
          onNavigate={navigate}
        />
      )
    }

    if (auth.user?.role !== 'admin') {
      return (
        <main className="flex min-h-screen flex-col items-center justify-center bg-[#fcf8f2] px-5 text-center">
          <h1 className="font-serif text-3xl font-normal text-[#2c241e]">
            Akses admin diperlukan
          </h1>
          <p className="mt-3 max-w-md text-sm leading-6 text-[#675a4e]">
            Akun ini tidak memiliki izin untuk membuka dashboard admin.
          </p>
          <button
            className="mt-6 min-h-11 rounded-lg bg-[#8b4926] px-5 text-sm font-medium text-white transition-colors hover:bg-[#713a20]"
            onClick={() => navigate('/')}
            type="button"
          >
            Kembali ke toko
          </button>
        </main>
      )
    }

    return <AdminApp auth={auth} onNavigate={navigate} />
  }

  if (pathname === '/login' || pathname === '/register') {
    return (
      <LoginPage
        auth={auth}
        initialMode={pathname === '/register' ? 'register' : 'login'}
        key={pathname}
        onNavigate={navigate}
      />
    )
  }

  return <Storefront auth={auth} onNavigate={navigate} />
}

function Storefront({ auth, onNavigate }) {
  const catalog = useCatalog()
  const [activeTab, setActiveTab] = useState('home')
  const [showAllHome, setShowAllHome] = useState(false)
  const [cart, setCart] = useState(() => readStoredJson(CART_STORAGE_KEY, []))
  const [wishlistIds, setWishlistIds] = useState(() =>
    readStoredJson(WISHLIST_STORAGE_KEY, [101, 102, 103]),
  )
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState(null)

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart))
    } catch {
      // Ignore storage quota errors
    }
  }, [cart])

  useEffect(() => {
    try {
      window.localStorage.setItem(
        WISHLIST_STORAGE_KEY,
        JSON.stringify(wishlistIds),
      )
    } catch {
      // Ignore storage quota errors
    }
  }, [wishlistIds])

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0)

  function addToCart(product, quantityToAdd = 1) {
    if (product.stock < 1) return
    const qty = Math.max(1, quantityToAdd)

    setCart((currentCart) => {
      const existing = currentCart.find((item) => item.product.id === product.id)

      if (existing) {
        return currentCart.map((item) =>
          item.product.id === product.id
            ? {
                ...item,
                quantity: Math.min(
                  item.quantity + qty,
                  product.stock || 99,
                ),
              }
            : item,
        )
      }

      return [
        ...currentCart,
        { product, quantity: Math.min(qty, product.stock || 99) },
      ]
    })

    setSelectedProduct(null)
    setIsCartOpen(true)
  }

  function updateCartQuantity(productId, quantity) {
    if (quantity < 1) return
    setCart((currentCart) =>
      currentCart.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item,
      ),
    )
  }

  function removeFromCart(productId) {
    setCart((currentCart) =>
      currentCart.filter((item) => item.product.id !== productId),
    )
  }

  function clearCart() {
    setCart([])
  }

  function toggleWishlist(productId) {
    setWishlistIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId],
    )
  }

  function handleSelectCategoryFromHeader(genderKey) {
    catalog.setCategoryId('')
    catalog.setGender(genderKey === 'women' ? 'female' : genderKey)
    setActiveTab('home')
  }

  return (
    <StoreLayout
      activeTab={activeTab}
      cartCount={cartCount}
      onCartOpen={() => setIsCartOpen(true)}
      onLoginClick={() => onNavigate('/login')}
      onProfileOpen={() => setIsProfileOpen(true)}
      onSelectCategory={handleSelectCategoryFromHeader}
      onTabChange={(tab) => {
        setActiveTab(tab)
        if (tab === 'home') {
          setShowAllHome(false)
        }
      }}
      user={auth.user}
      wishlistCount={wishlistIds.length}
    >
      <HomePage
        activeTab={activeTab}
        catalog={catalog}
        onProductOpen={setSelectedProduct}
        onShowAllBestSellers={() => {
          if (activeTab !== 'home') {
            setActiveTab('home')
            setShowAllHome(true)
          } else {
            setShowAllHome((prev) => !prev)
          }
        }}
        onToggleWishlist={toggleWishlist}
        showAllHome={showAllHome}
        wishlistIds={wishlistIds}
      />

      {selectedProduct && (
        <ProductDetailModal
          isWishlisted={wishlistIds.includes(selectedProduct.id)}
          key={selectedProduct.id}
          onAddToCart={addToCart}
          onClose={() => setSelectedProduct(null)}
          onToggleWishlist={toggleWishlist}
          product={selectedProduct}
        />
      )}

      {isCartOpen && (
        <CartDrawer
          cart={cart}
          onClearCart={clearCart}
          onClose={() => setIsCartOpen(false)}
          onRemove={removeFromCart}
          onUpdateQuantity={updateCartQuantity}
        />
      )}

      {isProfileOpen && auth.user && (
        <ProfileSidebar
          cartCount={cartCount}
          onClose={() => setIsProfileOpen(false)}
          onLogout={auth.logout}
          onOpenAdmin={() => onNavigate('/admin')}
          onOpenCart={() => setIsCartOpen(true)}
          onOpenWishlist={() => setActiveTab('wishlist')}
          token={auth.token}
          user={auth.user}
          wishlistCount={wishlistIds.length}
        />
      )}
    </StoreLayout>
  )
}

export default App
