import { useCallback, useContext, useEffect, useState } from 'react'
import StoreLayout from './layouts/user/UserLayout'
import HomePage from './pages/user/HomePage'
import CatalogPage from './pages/user/CatalogPage'
import WishlistPage from './pages/user/WishlistPage'
import LoginPage from './pages/user/LoginPage'
import ProductDetailPage from './pages/user/ProductDetailPage'
import ProfilePage from './pages/user/ProfilePage'
import CheckoutPage from './pages/user/CheckoutPage'
import ComparePage from './pages/user/ComparePage'
import CartDrawer from './components/user/CartDrawer'
import AddToCartModal from './components/user/AddToCartModal'
import { AuthContext } from './utils/AuthContext'
import { CatalogContext } from './utils/ProductState'
import { CatalogProvider } from './context/CatalogContext'
import { StoreContext } from './utils/CartState'
import { StoreProvider } from './context/StoreContext'
import { CartProvider } from './utils/CartContext'
import { OrderProvider } from './utils/OrderContext'
import AdminApp from './pages/admin/AdminApp'
import {
  clearDirectCheckoutItem,
  readDirectCheckoutItem,
  saveDirectCheckoutItem,
} from './utils/shippingStorage'

// Fungsi normalizePathname menangani satu langkah pada fitur terkait.
function normalizePathname(pathname) {
  return pathname.replace(/\/+$/, '') || '/'
}

// Fungsi App menangani satu langkah pada fitur terkait.
function App() {
  const [pathname, setPathname] = useState(() =>
    normalizePathname(window.location.pathname),
  )
  const [locationSearch, setLocationSearch] = useState(() => window.location.search)
  const auth = useContext(AuthContext)

  useEffect(() => {
    // Fungsi handlePopState menangani satu langkah pada fitur terkait.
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

// Fungsi Storefront menangani satu langkah pada fitur terkait.
function Storefront({ auth, locationSearch, onNavigate, pathname }) {
  const isAdmin = auth.user?.role === 'admin'
  const isCustomerSession = Boolean(auth.token && auth.user && !isAdmin)

  return (
    <CartProvider enabled={isCustomerSession && !isAdmin} token={auth.token}>
      <OrderProvider enabled={isCustomerSession && !isAdmin} token={auth.token}>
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
      </OrderProvider>
    </CartProvider>
  )
}

// Fungsi StorefrontContent menangani satu langkah pada fitur terkait.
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
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [cartSelection, setCartSelection] = useState(null)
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
  const isCatalogRoute = pathname === '/catalog'
  const compareIds = compareProducts.map((item) => item.id)
  const checkoutMode =
    new URLSearchParams(locationSearch).get('mode') === 'direct'
      ? 'direct'
      : 'cart'

  // Fungsi openProductPage menangani satu langkah pada fitur terkait.
function openProductPage(product) {
    if (!product) return
    const identifier = product.slug || product.id
    onNavigate(`/product/${encodeURIComponent(identifier)}`)
  }

  // Fungsi compareProduct menangani satu langkah pada fitur terkait.
function compareProduct(product) {
    if (!product) return
    selectForCompare(product)
    onNavigate('/compare')
  }

  // Buka pemilih jumlah yang sama dari setiap halaman produk.
  function addToCart(product, quantityToAdd = 1) {
    if (isAdmin || !product || product.stock < 1) return
    clearCartError()
    setIsCartOpen(false)
    setCartSelection({ product, quantity: quantityToAdd })
  }

  // Fungsi buyNow menangani satu langkah pada fitur terkait.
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

  // Fungsi updateDirectQuantity menangani satu langkah pada fitur terkait.
function updateDirectQuantity(nextQty) {
    setDirectCheckoutItem((prev) => {
      if (!prev?.product) return prev
      const updated = { ...prev, quantity: nextQty }
      saveDirectCheckoutItem(prev.product, nextQty)
      return updated
    })
  }

  // Fungsi clearDirectItem menangani satu langkah pada fitur terkait.
function clearDirectItem() {
    clearDirectCheckoutItem()
    setDirectCheckoutItem(null)
  }

  // Fungsi handleTabChange menangani satu langkah pada fitur terkait.
function handleTabChange(tab) {
    setActiveTab(tab)
    onNavigate(tab === 'explore' ? '/catalog' : '/')
  }

  return (
    <StoreLayout
      activeTab={isCatalogRoute ? 'explore' : isProfileRoute || isCheckoutRoute || isCompareRoute ? '' : activeTab === 'explore' ? 'home' : activeTab}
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
      onTabChange={(nextTab) => {
        if (isAdmin && nextTab === 'wishlist') {
          handleTabChange('home')
          return
        }
        handleTabChange(nextTab)
      }}
      user={auth.user}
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
          isCartLoading={isCartLoading}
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
        />
      ) : isProfileRoute ? (
        <ProfilePage
          cart={cart}
          cartCount={cartCount}
          catalogProducts={catalog.products}
          isCheckingAuth={auth.isCheckingAuth}
          onAddToCart={isAdmin ? undefined : addToCart}
          onBack={() => onNavigate('/')}
          onBuyNow={isAdmin ? undefined : buyNow}
          onLogin={() => onNavigate('/login')}
          onLogout={auth.logout}
          onOpenAdmin={() => onNavigate('/admin')}
          onOpenCart={() => {
            if (isAdmin) return
            setCartInitialStep('cart')
            setIsCartOpen(true)
          }}
          onProductOpen={openProductPage}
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
      ) : isCatalogRoute ? (
        <CatalogProvider key="catalog-page">
          <CatalogPage
            onAddToCart={isAdmin ? undefined : addToCart}
            onBuyNow={isAdmin ? undefined : buyNow}
            onProductOpen={openProductPage}
          />
        </CatalogProvider>
      ) : activeTab === 'wishlist' && !isAdmin ? (
        <WishlistPage
          catalog={catalog}
          wishlistIds={wishlistIds}
          onAddToCart={addToCart}
          onBuyNow={buyNow}
          onOpenExplore={() => handleTabChange('explore')}
          onProductOpen={openProductPage}
        />
      ) : (
        <CatalogProvider key="home-page">
          <HomePage
            onAddToCart={isAdmin ? undefined : addToCart}
            onBuyNow={isAdmin ? undefined : buyNow}
            onOpenExplore={() => handleTabChange('explore')}
            onProductOpen={openProductPage}
          />
        </CatalogProvider>
      )}

      {!isAdmin && cartSelection && (
        <AddToCartModal
          key={cartSelection.product.id}
          product={cartSelection.product}
          initialQuantity={cartSelection.quantity}
          cartQuantity={cart.find((item) => item.product.id === cartSelection.product.id)?.quantity || 0}
          error={cartError}
          onConfirm={addItem}
          onClose={() => setCartSelection(null)}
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
