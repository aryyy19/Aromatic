import { useCallback, useContext, useEffect, useState } from 'react'
import StoreLayout from './layouts/PublicLayout'
import HomePage from './pages/public/HomePage'
import LoginPage from './pages/public/LoginPage'
import ProductDetailPage from './pages/public/ProductDetailPage'
import ProfilePage from './pages/public/ProfilePage'
import CheckoutPage from './pages/public/CheckoutPage'
import ComparePage from './pages/public/ComparePage'
import CompareBar from './components/catalog/CompareBar'
import CartDrawer from './components/common/CartDrawer'
import { AuthContext } from './context/authState'
import { CatalogContext } from './context/catalogState'
import { CatalogProvider } from './context/CatalogContext'
import { StoreContext } from './context/storeState'
import { StoreProvider } from './context/StoreContext'
import AdminApp from './pages/admin/AdminApp'
import {
  clearDirectCheckoutItem,
  readDirectCheckoutItem,
  saveDirectCheckoutItem,
} from './utils/shippingStorage'

function normalizePathname(pathname) {
  return pathname.replace(/\/+$/, '') || '/'
}

function App() {
  const [pathname, setPathname] = useState(() =>
    normalizePathname(window.location.pathname),
  )
  const [locationSearch, setLocationSearch] = useState(() => window.location.search)
  const auth = useContext(AuthContext)

  useEffect(() => {
    function handlePopState() {
      setPathname(normalizePathname(window.location.pathname))
      setLocationSearch(window.location.search)
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const navigate = useCallback((nextPath) => {
    const [rawPath, rawSearch = ''] = nextPath.split('?')
    const normalized = normalizePathname(rawPath)
    const nextSearch = rawSearch ? `?${rawSearch}` : ''
    const fullUrl = `${normalized}${nextSearch}`
    if (`${normalizePathname(window.location.pathname)}${window.location.search}` !== fullUrl) {
      window.history.pushState({}, '', fullUrl)
    }
    setPathname(normalized)
    setLocationSearch(nextSearch)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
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

    return <AdminApp auth={auth} onNavigate={navigate} pathname={pathname} />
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

  return (
    <Storefront
      auth={auth}
      locationSearch={locationSearch}
      onNavigate={navigate}
      pathname={pathname}
    />
  )
}

function Storefront({ auth, locationSearch, onNavigate, pathname }) {
  const isAdmin = auth.user?.role === 'admin'
  const isCustomerSession = Boolean(auth.token && auth.user && !isAdmin)

  return (
    <StoreProvider
      isAdmin={isAdmin}
      isCustomerSession={isCustomerSession}
      key={`${auth.token || 'guest'}-${auth.user?.role || 'pending'}`}
      token={auth.token}
    >
      <CatalogProvider>
        <StorefrontContent
          auth={auth}
          isAdmin={isAdmin}
          locationSearch={locationSearch}
          onNavigate={onNavigate}
          pathname={pathname}
        />
      </CatalogProvider>
    </StoreProvider>
  )
}

function StorefrontContent({ auth, isAdmin, locationSearch, onNavigate, pathname }) {
  const catalog = useContext(CatalogContext)
  const {
    addItem,
    cart,
    cartCount,
    cartError,
    checkout,
    clearCartError,
    clearCompare,
    compareNotice,
    compareProducts,
    isCartLoading,
    removeCompare,
    removeItem,
    selectForCompare,
    toggleCompare,
    toggleWishlist,
    updateItemQuantity,
    wishlistIds,
  } = useContext(StoreContext)
  const [activeTab, setActiveTab] = useState('home')
  const [showAllHome, setShowAllHome] = useState(false)
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [cartInitialStep, setCartInitialStep] = useState('cart')
  const [directCheckoutItem, setDirectCheckoutItem] = useState(() =>
    readDirectCheckoutItem(),
  )

  const productMatch = pathname.match(/^\/product\/([^/]+)$/)
  const productIdentifier = productMatch ? decodeURIComponent(productMatch[1]) : null
  const isProductDetailRoute = Boolean(productIdentifier)
  const isProfileRoute = pathname === '/profile' || pathname === '/dashboard'
  const isCheckoutRoute = pathname === '/checkout'
  const isCompareRoute = pathname === '/compare'
  const compareIds = compareProducts.map((item) => item.id)
  const checkoutMode =
    new URLSearchParams(locationSearch).get('mode') === 'direct'
      ? 'direct'
      : 'cart'

  function openProductPage(product) {
    if (!product) return
    const identifier = product.slug || product.id
    onNavigate(`/product/${encodeURIComponent(identifier)}`)
  }

  function compareProduct(product) {
    if (!product) return
    selectForCompare(product)
    onNavigate('/compare')
  }

  async function addToCart(product, quantityToAdd = 1) {
    if (isAdmin || product.stock < 1) return
    const ok = await addItem(product, quantityToAdd)
    if (ok !== false) {
      setCartInitialStep('cart')
      setIsCartOpen(true)
    }
  }

  function buyNow(product, quantityToAdd = 1) {
    if (isAdmin || !product || product.stock < 1) return
    const nextDirect = {
      product,
      quantity: Math.max(1, Number(quantityToAdd) || 1),
    }
    saveDirectCheckoutItem(product, nextDirect.quantity)
    setDirectCheckoutItem(nextDirect)
    setIsCartOpen(false)
    onNavigate('/checkout?mode=direct')
  }

  function updateDirectQuantity(nextQty) {
    setDirectCheckoutItem((prev) => {
      if (!prev?.product) return prev
      const updated = { ...prev, quantity: nextQty }
      saveDirectCheckoutItem(prev.product, nextQty)
      return updated
    })
  }

  function clearDirectItem() {
    clearDirectCheckoutItem()
    setDirectCheckoutItem(null)
  }

  function handleSelectCategoryFromHeader(genderKey) {
    catalog.setCategoryId('')
    catalog.setGender(genderKey === 'women' ? 'female' : genderKey)
    setActiveTab('home')
    if (isProductDetailRoute || isProfileRoute || isCheckoutRoute || isCompareRoute) {
      onNavigate('/')
    }
  }

  function handleTabChange(tab) {
    setActiveTab(tab)
    if (tab === 'home') {
      setShowAllHome(false)
    }
    if (isProductDetailRoute || isProfileRoute || isCheckoutRoute || isCompareRoute) {
      onNavigate('/')
    }
  }

  return (
    <StoreLayout
      activeTab={isProfileRoute || isCheckoutRoute || isCompareRoute ? '' : activeTab}
      cartCount={cartCount}
      compareCount={compareProducts.length}
      hideBottomNav={isProductDetailRoute || isCheckoutRoute}
      isAdmin={isAdmin}
      isCompareActive={isCompareRoute}
      onCartOpen={() => {
        if (isAdmin) return
        setCartInitialStep('cart')
        setIsCartOpen(true)
      }}
      onCompareOpen={() => onNavigate('/compare')}
      onLoginClick={() => onNavigate('/login')}
      onOpenAdmin={() => onNavigate('/admin')}
      onProfileOpen={() => onNavigate('/profile')}
      onSelectCategory={handleSelectCategoryFromHeader}
      onTabChange={(nextTab) => {
        if (isAdmin && nextTab === 'wishlist') {
          handleTabChange('home')
          return
        }
        handleTabChange(nextTab)
      }}
      user={auth.user}
      wishlistCount={wishlistIds.length}
    >
      {isCompareRoute ? (
        <ComparePage
          catalogProducts={catalog.products}
          compareNotice={compareNotice}
          compareProducts={compareProducts}
          isAdmin={isAdmin}
          onAddToCart={addToCart}
          onBack={() => onNavigate('/')}
          onBuyNow={buyNow}
          onClearCompare={clearCompare}
          onProductOpen={openProductPage}
          onRemoveCompare={removeCompare}
          onToggleCompare={toggleCompare}
        />
      ) : isCheckoutRoute ? (
        <CheckoutPage
          cart={cart}
          checkoutMode={checkoutMode}
          directItem={directCheckoutItem}
          isAdmin={isAdmin}
          isAuthenticated={auth.isAuthenticated}
          key={`${checkoutMode}-${auth.user?.id || 'guest'}`}
          onBack={() => {
            if (checkoutMode === 'direct' && directCheckoutItem?.product) {
              openProductPage(directCheckoutItem.product)
            } else {
              onNavigate('/')
            }
          }}
          onCheckout={checkout}
          onClearDirectItem={clearDirectItem}
          onGoToDashboard={() => onNavigate('/profile')}
          onLogin={() => {
            const target =
              checkoutMode === 'direct'
                ? '/checkout?mode=direct'
                : '/checkout'
            onNavigate(`/login?redirect=${encodeURIComponent(target)}`)
          }}
          onOpenAdmin={() => onNavigate('/admin')}
          onUpdateDirectQuantity={updateDirectQuantity}
          user={auth.user}
        />
      ) : isProfileRoute ? (
        <ProfilePage
          cart={cart}
          cartCount={cartCount}
          catalogProducts={catalog.products}
          compareIds={compareIds}
          isCheckingAuth={auth.isCheckingAuth}
          onBack={() => onNavigate('/')}
          onLogin={() => onNavigate('/login')}
          onLogout={auth.logout}
          onOpenAdmin={() => onNavigate('/admin')}
          onOpenCart={() => {
            if (isAdmin) return
            setCartInitialStep('cart')
            setIsCartOpen(true)
          }}
          onProductOpen={openProductPage}
          onToggleCompare={compareProduct}
          onToggleWishlist={isAdmin ? undefined : toggleWishlist}
          token={auth.token}
          user={auth.user}
          wishlistIds={wishlistIds}
        />
      ) : isProductDetailRoute ? (
        <ProductDetailPage
          catalogProducts={catalog.products}
          compareIds={compareIds}
          isAdmin={isAdmin}
          onAddToCart={addToCart}
          onBack={() => onNavigate('/')}
          onBuyNow={buyNow}
          onOpenAdmin={() => onNavigate('/admin')}
          onProductOpen={openProductPage}
          onToggleCompare={compareProduct}
          onToggleWishlist={isAdmin ? undefined : toggleWishlist}
          productIdentifier={productIdentifier}
          wishlistIds={wishlistIds}
        />
      ) : (
        <HomePage
          activeTab={isAdmin && activeTab === 'wishlist' ? 'home' : activeTab}
          catalog={catalog}
          compareIds={compareIds}
          onAddToCart={isAdmin ? undefined : addToCart}
          onOpenCompare={() => onNavigate('/compare')}
          onOpenExplore={() => handleTabChange('explore')}
          onProductOpen={openProductPage}
          onShowAllBestSellers={() => {
            if (activeTab !== 'home') {
              setActiveTab('home')
              setShowAllHome(true)
            } else {
              setShowAllHome((prev) => !prev)
            }
          }}
          onToggleCompare={compareProduct}
          onToggleWishlist={isAdmin ? undefined : toggleWishlist}
          showAllHome={showAllHome}
          wishlistIds={wishlistIds}
        />
      )}

      {!isCompareRoute && !isCheckoutRoute && (
        <CompareBar
          compareNotice={compareNotice}
          compareProducts={compareProducts}
          hideOnMobile={isProductDetailRoute}
          onClear={clearCompare}
          onOpenCompare={() => onNavigate('/compare')}
          onRemove={removeCompare}
        />
      )}

      {!isAdmin && isCartOpen && (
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
            onNavigate('/login?redirect=%2Fcheckout')
          }}
          onProceedToCheckout={() => {
            setIsCartOpen(false)
            onNavigate('/checkout')
          }}
          onRemove={removeItem}
          onUpdateQuantity={updateItemQuantity}
        />
      )}
    </StoreLayout>
  )
}

export default App
