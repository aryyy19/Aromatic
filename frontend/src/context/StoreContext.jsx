import { useEffect, useState } from 'react'
import { StoreContext } from './storeState'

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

export function StoreProvider({ children }) {
  const [cart, setCart] = useState(() => readStoredJson(CART_STORAGE_KEY, []))
  const [wishlistIds, setWishlistIds] = useState(() =>
    readStoredJson(WISHLIST_STORAGE_KEY, [101, 102, 103]),
  )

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

  function addItem(product, quantityToAdd = 1) {
    if (product.stock < 1) return
    const quantity = Math.max(1, quantityToAdd)

    setCart((currentCart) => {
      const existing = currentCart.find(
        (item) => item.product.id === product.id,
      )

      if (existing) {
        return currentCart.map((item) =>
          item.product.id === product.id
            ? {
                ...item,
                quantity: Math.min(
                  item.quantity + quantity,
                  product.stock || 99,
                ),
              }
            : item,
        )
      }

      return [
        ...currentCart,
        { product, quantity: Math.min(quantity, product.stock || 99) },
      ]
    })
  }

  function updateItemQuantity(productId, quantity) {
    if (quantity < 1) return
    setCart((currentCart) =>
      currentCart.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item,
      ),
    )
  }

  function removeItem(productId) {
    setCart((currentCart) =>
      currentCart.filter((item) => item.product.id !== productId),
    )
  }

  function toggleWishlist(productId) {
    setWishlistIds((currentIds) =>
      currentIds.includes(productId)
        ? currentIds.filter((id) => id !== productId)
        : [...currentIds, productId],
    )
  }

  const value = {
    addItem,
    cart,
    cartCount,
    clearCart: () => setCart([]),
    removeItem,
    toggleWishlist,
    updateItemQuantity,
    wishlistIds,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}
