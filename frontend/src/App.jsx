import { useState } from 'react'
import StoreLayout from './layouts/StoreLayout'
import HomePage from './pages/HomePage'
import CartDrawer from './components/CartDrawer'
import ProductDetailModal from './components/ProductDetailModal'
import useCatalog from './hooks/useCatalog'
import AdminApp from './admin/AdminApp'

function App() {
  if (window.location.pathname.replace(/\/+$/, '') === '/admin') {
    return <AdminApp />
  }

  return <Storefront />
}

function Storefront() {
  const catalog = useCatalog()
  const [cart, setCart] = useState([])
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState(null)

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0)

  function addToCart(product) {
    if (product.stock < 1) return

    setCart((currentCart) => {
      const currentItem = currentCart.find(
        (item) => item.product.id === product.id,
      )

      if (currentItem) {
        return currentCart.map((item) =>
          item.product.id === product.id
            ? {
                ...item,
                quantity: Math.min(item.quantity + 1, product.stock),
              }
            : item,
        )
      }

      return [...currentCart, { product, quantity: 1 }]
    })
    setSelectedProduct(null)
    setIsCartOpen(true)
  }

  function updateCartQuantity(productId, quantity) {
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

  return (
    <StoreLayout
      cartCount={cartCount}
      onCartOpen={() => setIsCartOpen(true)}
    >
      <HomePage
        catalog={catalog}
        onAddToCart={addToCart}
        onProductOpen={setSelectedProduct}
      />
      <ProductDetailModal
        onAddToCart={addToCart}
        onClose={() => setSelectedProduct(null)}
        product={selectedProduct}
      />
      {isCartOpen && (
        <CartDrawer
          cart={cart}
          onClose={() => setIsCartOpen(false)}
          onRemove={removeFromCart}
          onUpdateQuantity={updateCartQuantity}
        />
      )}
    </StoreLayout>
  )
}

export default App
