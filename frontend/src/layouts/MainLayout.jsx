import { useContext, useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import StoreFrame from './StoreFrame'
import AddToCartModal from '../components/user/AddToCartModal'
import { CartProvider } from '../utils/CartContext'
import { OrderProvider } from '../utils/OrderContext'
import { StoreProvider } from '../utils/StoreContext'
import { StoreContext } from '../utils/CartState'
import { useAuth } from '../utils/AuthContext'
import { clearDirectCheckoutItem, readDirectCheckoutItem, saveDirectCheckoutItem } from '../utils/shippingStorage'
import { CatalogProvider } from '../utils/CatalogContext'

const tabPaths = { home: '/', explore: '/catalog', chatbot: '/chatbot', wishlist: '/wishlist' }

// Ikat keranjang dan pilihan produk pada sesi pengguna yang sedang aktif.
export default function MainLayout() {
  const auth = useAuth()
  const isAdmin = auth.user?.role === 'admin'
  const isCustomerSession = Boolean(auth.user && auth.token && !isAdmin)
  return (
    <CartProvider token={auth.token} enabled={isCustomerSession}>
      <OrderProvider token={auth.token}>
        <StoreProvider key={auth.user?.id || 'guest'} userId={auth.user?.id} token={auth.token} isAdmin={isAdmin} isCustomerSession={isCustomerSession}>
          <Storefront auth={auth} isAdmin={isAdmin} />
        </StoreProvider>
      </OrderProvider>
    </CartProvider>
  )
}

// Bagikan aksi belanja pada halaman dan tampilkan navigasi sesuai URL aktif.
function Storefront({ auth, isAdmin }) {
  const onNavigate = useNavigate()
  const location = useLocation()
  const pathname = location.pathname.replace(/\/+$/, '') || '/'
  const locationSearch = location.search
  const store = useContext(StoreContext)
  const { addItem, cart, cartCount, cartError, clearCartError, selectForCompare } = store
  const [cartSelection, setCartSelection] = useState(null)
  const [directCheckoutItem, setDirectCheckoutItem] = useState(readDirectCheckoutItem)
  const isChat = ['/chatbot', '/compare'].includes(pathname)
  const activeTab = isChat ? 'chatbot' : Object.keys(tabPaths).find(tab => tabPaths[tab] === pathname) || ''
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }) }, [pathname, locationSearch])

  function openProductPage(product) {
    if (!product) return
    const identifier = product.slug || product.id
    onNavigate(`/product/${encodeURIComponent(identifier)}`)
  }

  function compareProduct(product) {
    if (!product) return
    if (!requireLogin()) return
    selectForCompare(product)
    onNavigate('/compare')
  }

  // Buka pemilih jumlah yang sama dari setiap halaman produk.
  function addToCart(product, quantityToAdd = 1) {
    if (isAdmin || !product || product.stock < 1) return
    if (!requireLogin()) return
    clearCartError()
    setCartSelection({ product, quantity: quantityToAdd })
  }

  function buyNow(product, quantityToAdd = 1) {
    if (isAdmin || !product || product.stock < 1) return
    if (!requireLogin()) return
    const nextDirect = {
      product,
      quantity: Math.max(1, Number(quantityToAdd) || 1),
    }
    saveDirectCheckoutItem(product, nextDirect.quantity)
    setDirectCheckoutItem(nextDirect)
    onNavigate('/checkout?mode=direct')
  }

  function requireLogin() {
    if (auth.isAuthenticated && !auth.isCheckingAuth) return true
    toast.error('Silakan login terlebih dahulu.', { id: 'login-required' })
    onNavigate('/login?redirect=' + encodeURIComponent(pathname + locationSearch))
    return false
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


  const actions = {
    onProductOpen: openProductPage, onAddToCart: isAdmin ? undefined : addToCart,
    onBuyNow: isAdmin ? undefined : buyNow, onToggleCompare: compareProduct,
    onOpenExplore: () => onNavigate('/catalog'), onOpenAdmin: () => onNavigate('/admin'),
    directCheckoutItem, updateDirectQuantity, clearDirectItem,
  }

  return (
    <StoreFrame activeTab={activeTab} cartCount={cartCount} isAdmin={isAdmin}
      isChatActive={isChat} raiseChatButton={pathname === '/cart'}
      hideBottomNav={pathname.startsWith('/product/') || pathname === '/checkout'}
      onChatOpen={() => onNavigate('/chatbot')} onCartOpen={() => { clearCartError(); onNavigate('/cart') }}
      onLoginClick={() => onNavigate('/login')} onOpenAdmin={actions.onOpenAdmin}
      onProfileOpen={() => onNavigate('/profile')} onTabChange={tab => onNavigate(tabPaths[tab] || '/')}
      user={auth.user}>
      <CatalogProvider>
        <Outlet context={actions} />
      </CatalogProvider>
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

    </StoreFrame>
  )
}
