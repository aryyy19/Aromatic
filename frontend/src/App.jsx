import { useEffect, useState } from 'react'
import StoreLayout from './layouts/StoreLayout'
import HomePage from './pages/HomePage'
import CartDrawer from './components/CartDrawer'
import ProductDetailModal from './components/ProductDetailModal'
import useCatalog from './hooks/useCatalog'

const WISHLIST_STORAGE_KEY = 'perfume_store_wishlist'
const CART_STORAGE_KEY = 'perfume_store_cart'

function readStoredJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function App() {
  const catalog = useCatalog()
  const [activeTab, setActiveTab] = useState('home')
  const [showAllHome, setShowAllHome] = useState(false)
  const [cart, setCart] = useState(() => readStoredJson(CART_STORAGE_KEY, []))
  const [wishlistIds, setWishlistIds] = useState(() =>
    readStoredJson(WISHLIST_STORAGE_KEY, [101, 102, 103]),
  )
  const [isCartOpen, setIsCartOpen] = useState(false)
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
      onSelectCategory={handleSelectCategoryFromHeader}
      onTabChange={(tab) => {
        setActiveTab(tab)
        if (tab === 'home') {
          setShowAllHome(false)
        }
      }}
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
    </StoreLayout>
  )
}

export default App
