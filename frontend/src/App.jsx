import { useCallback, useContext, useEffect, useState } from 'react'
import StoreLayout from './layouts/PublicLayout'
import HomePage from './pages/public/HomePage'
import LoginPage from './pages/public/LoginPage'
import ProductDetailPage from './pages/public/ProductDetailPage'
import ProfilePage from './pages/public/ProfilePage'
import CartDrawer from './components/common/CartDrawer'
import { AuthContext } from './context/authState'
import { CatalogContext } from './context/catalogState'
import { CatalogProvider } from './context/CatalogContext'
import { StoreContext } from './context/storeState'
import { StoreProvider } from './context/StoreContext'
import AdminApp from './pages/admin/AdminApp'

function normalizePathname(pathname) {
  return pathname.replace(/\/+$/, '') || '/'
}

function App() {
  const [pathname, setPathname] = useState(() =>
    normalizePathname(window.location.pathname),
  )
  const auth = useContext(AuthContext)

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

  return <Storefront auth={auth} onNavigate={navigate} pathname={pathname} />
}

function Storefront({ auth, onNavigate, pathname }) {
  return (
    <StoreProvider key={auth.token || 'guest'} token={auth.token}>
      <CatalogProvider>
        <StorefrontContent
          auth={auth}
          onNavigate={onNavigate}
          pathname={pathname}
        />
      </CatalogProvider>
    </StoreProvider>
  )
}

function StorefrontContent({ auth, onNavigate, pathname }) {
  const catalog = useContext(CatalogContext)
  const {
    addItem,
    cart,
    cartCount,
    cartError,
    checkout,
    clearCartError,
    isCartLoading,
    removeItem,
    toggleWishlist,
    updateItemQuantity,
    wishlistIds,
  } = useContext(StoreContext)
  const [activeTab, setActiveTab] = useState('home')
  const [showAllHome, setShowAllHome] = useState(false)
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [cartInitialStep, setCartInitialStep] = useState('cart')

  const productMatch = pathname.match(/^\/product\/([^/]+)$/)
  const productIdentifier = productMatch ? decodeURIComponent(productMatch[1]) : null
  const isProductDetailRoute = Boolean(productIdentifier)
  const isProfileRoute = pathname === '/profile'

  function openProductPage(product) {
    if (!product) return
    const identifier = product.slug || product.id
    onNavigate(`/product/${encodeURIComponent(identifier)}`)
  }

  async function addToCart(product, quantityToAdd = 1) {
    if (product.stock < 1) return
    const ok = await addItem(product, quantityToAdd)
    if (ok !== false) {
      setCartInitialStep('cart')
      setIsCartOpen(true)
    }
  }

  async function buyNow(product, quantityToAdd = 1) {
    if (product.stock < 1) return
    const ok = await addItem(product, quantityToAdd)
    if (ok !== false) {
      setCartInitialStep(auth.isAuthenticated ? 'address' : 'cart')
      setIsCartOpen(true)
    }
  }

  function handleSelectCategoryFromHeader(genderKey) {
    catalog.setCategoryId('')
    catalog.setGender(genderKey === 'women' ? 'female' : genderKey)
    setActiveTab('home')
    if (isProductDetailRoute || isProfileRoute) {
      onNavigate('/')
    }
  }

  function handleTabChange(tab) {
    setActiveTab(tab)
    if (tab === 'home') {
      setShowAllHome(false)
    }
    if (isProductDetailRoute || isProfileRoute) {
      onNavigate('/')
    }
  }

  return (
    <StoreLayout
      activeTab={isProfileRoute ? '' : activeTab}
      cartCount={cartCount}
      hideBottomNav={isProductDetailRoute}
      onCartOpen={() => {
        setCartInitialStep('cart')
        setIsCartOpen(true)
      }}
      onLoginClick={() => onNavigate('/login')}
      onProfileOpen={() => onNavigate('/profile')}
      onSelectCategory={handleSelectCategoryFromHeader}
      onTabChange={handleTabChange}
      user={auth.user}
      wishlistCount={wishlistIds.length}
    >
      {isProfileRoute ? (
        <ProfilePage
          cartCount={cartCount}
          isCheckingAuth={auth.isCheckingAuth}
          onBack={() => onNavigate('/')}
          onLogin={() => onNavigate('/login')}
          onLogout={auth.logout}
          onOpenAdmin={() => onNavigate('/admin')}
          onOpenCart={() => {
            setCartInitialStep('cart')
            setIsCartOpen(true)
          }}
          onOpenWishlist={() => {
            setActiveTab('wishlist')
            onNavigate('/')
          }}
          token={auth.token}
          user={auth.user}
          wishlistCount={wishlistIds.length}
        />
      ) : isProductDetailRoute ? (
        <ProductDetailPage
          catalogProducts={catalog.products}
          onAddToCart={addToCart}
          onBack={() => onNavigate('/')}
          onBuyNow={buyNow}
          onProductOpen={openProductPage}
          onToggleWishlist={toggleWishlist}
          productIdentifier={productIdentifier}
          wishlistIds={wishlistIds}
        />
      ) : (
        <HomePage
          activeTab={activeTab}
          catalog={catalog}
          onProductOpen={openProductPage}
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
      )}

      {isCartOpen && (
        <CartDrawer
          cart={cart}
          cartError={cartError}
          initialStep={cartInitialStep}
          isAuthenticated={auth.isAuthenticated}
          isCartLoading={isCartLoading}
          key={cartInitialStep}
          onCheckout={checkout}
          onClose={() => setIsCartOpen(false)}
          onClearError={clearCartError}
          onLogin={() => {
            setIsCartOpen(false)
            onNavigate('/login')
          }}
          onRemove={removeItem}
          onUpdateQuantity={updateItemQuantity}
        />
      )}
    </StoreLayout>
  )
}

export default App
