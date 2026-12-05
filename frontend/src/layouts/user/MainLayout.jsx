import { useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import StoreHeader from '../../components/user/StoreHeader'
import BottomNavigation from '../../components/user/BottomNavigation'
import CompareBar from '../../components/user/CompareBar'
import CartDrawer from '../../components/user/CartDrawer'
import { useAuth } from '../../utils/AuthContext'
import { useCart } from '../../utils/CartContext'
import { useOrders } from '../../utils/OrderContext'
import {
  clearDirectCheckoutItem,
  readDirectCheckoutItem,
  saveDirectCheckoutItem,
} from '../../utils/shippingStorage'

export default function MainLayout() {
  const { isAuthenticated, user } = useAuth()
  const {
    addItem,
    cart,
    cartCount,
    cartError,
    clearCartError,
    clearCompare,
    compareNotice,
    compareProducts,
    isCartLoading,
    removeCompare,
    removeItem,
    updateItemQuantity,
  } = useCart()
  const { checkout } = useOrders()

  const location = useLocation()
  const navigate = useNavigate()

  const [activeTab, setActiveTab] = useState('home')
  const [showAllHome, setShowAllHome] = useState(false)
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [cartInitialStep, setCartInitialStep] = useState('cart')
  const [directCheckoutItem, setDirectCheckoutItem] = useState(() =>
    readDirectCheckoutItem(),
  )

  const pathname = location.pathname.replace(/\/+$/, '') || '/'
  const isProductDetailRoute = pathname.startsWith('/product/')
  const isProfileRoute = pathname === '/profile' || pathname === '/dashboard'
  const isCheckoutRoute = pathname === '/checkout'
  const isCompareRoute = pathname === '/compare'

  // Gulir ke atas setiap kali berpindah halaman
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [location.pathname, location.search])

  function openProductPage(product) {
    if (!product) return
    const identifier = product.slug || product.id
    navigate(`/product/${encodeURIComponent(identifier)}`)
  }

  function openCartDrawer(step = 'cart') {
    setCartInitialStep(step)
    setIsCartOpen(true)
  }

  async function addToCart(product, quantityToAdd = 1) {
    if (!product || product.stock < 1) return
    const ok = await addItem(product, quantityToAdd)
    if (ok !== false) {
      openCartDrawer('cart')
    }
  }

  function buyNow(product, quantityToAdd = 1) {
    if (!product || product.stock < 1) return
    const nextDirect = {
      product,
      quantity: Math.max(1, Number(quantityToAdd) || 1),
    }
    saveDirectCheckoutItem(product, nextDirect.quantity)
    setDirectCheckoutItem(nextDirect)
    setIsCartOpen(false)
    navigate('/checkout?mode=direct')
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

  function handleTabChange(tab) {
    setActiveTab(tab)
    if (tab === 'home') {
      setShowAllHome(false)
    }
    if (pathname !== '/') {
      navigate('/')
    }
  }

  return (
    <div
      className={`min-h-screen bg-[#faf8fd] text-[#181322] md:pb-8 ${
        isProductDetailRoute || isCheckoutRoute ? 'pb-6' : 'pb-24'
      }`}
    >
      <StoreHeader
        activeTab={isProfileRoute || isCheckoutRoute || isCompareRoute ? '' : activeTab}
        cartCount={cartCount}
        compareCount={compareProducts.length}
        isCompareActive={isCompareRoute}
        onCartOpen={() => openCartDrawer('cart')}
        onCompareOpen={() => navigate('/compare')}
        onLoginClick={() => navigate('/login')}
        onProfileOpen={() => navigate('/profile')}
        onTabChange={handleTabChange}
        user={user}
      />

      <main className="mx-auto max-w-6xl px-4 pb-8 pt-3 sm:px-6 sm:pt-6 lg:px-8">
        <div className="rounded-3xl bg-white p-4 shadow-[0_12px_40px_rgba(99,62,158,0.06)] sm:p-6 lg:p-8">
          {/* Halaman user dirender melalui Outlet React Router DOM */}
          <Outlet
            context={{
              activeTab,
              addToCart,
              buyNow,
              clearDirectItem,
              directCheckoutItem,
              openCartDrawer,
              openProductPage,
              setActiveTab,
              setShowAllHome,
              showAllHome,
              updateDirectQuantity,
            }}
          />
        </div>

        <footer className="mt-8 hidden flex-col items-center justify-between gap-4 border-t border-[#eae2f3] pt-6 text-xs text-[#6e677a] sm:flex sm:flex-row">
          <div className="flex items-center gap-2 font-extrabold tracking-tight">
            <span className="text-[#181322]">Aromatic</span>
          </div>
          <p>Temukan aroma khas Anda — koleksi parfum pilihan terbaik.</p>
          <span>© 2026 Aromatic</span>
        </footer>
      </main>

      {!(isProductDetailRoute || isCheckoutRoute) && (
        <BottomNavigation
          activeTab={isProfileRoute || isCompareRoute ? '' : activeTab}
          cartCount={cartCount}
          compareCount={compareProducts.length}
          isCompareActive={isCompareRoute}
          onCartOpen={() => openCartDrawer('cart')}
          onCompareOpen={() => navigate('/compare')}
          onTabChange={handleTabChange}
        />
      )}

      {!isCompareRoute && !isCheckoutRoute && (
        <CompareBar
          compareNotice={compareNotice}
          compareProducts={compareProducts}
          hideOnMobile={isProductDetailRoute}
          onClear={clearCompare}
          onOpenCompare={() => navigate('/compare')}
          onRemove={removeCompare}
        />
      )}

      {isCartOpen && (
        <CartDrawer
          cart={cart}
          cartError={cartError}
          initialStep={cartInitialStep}
          isAuthenticated={isAuthenticated}
          isCartLoading={isCartLoading}
          key={cartInitialStep}
          onCheckout={checkout}
          onClose={() => setIsCartOpen(false)}
          onClearError={clearCartError}
          onLogin={() => {
            setIsCartOpen(false)
            navigate('/login?redirect=%2Fcheckout')
          }}
          onProceedToCheckout={() => {
            setIsCartOpen(false)
            navigate('/checkout')
          }}
          onRemove={removeItem}
          onUpdateQuantity={updateItemQuantity}
        />
      )}
    </div>
  )
}
