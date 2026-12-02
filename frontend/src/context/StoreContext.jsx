import { useEffect, useState } from 'react'
import {
  addUserCartItem,
  checkoutUserCart,
  clearUserCart,
  getUserCart,
  removeUserCartItem,
  updateUserCartItem,
} from '../api/authApi'
import { StoreContext } from './storeState'

const WISHLIST_STORAGE_KEY = 'perfume_store_wishlist'
const GUEST_CART_STORAGE_KEY = 'perfume_store_guest_cart'

function readStoredJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function normalizeApiCartItem(item) {
  return {
    cartItemId: item.id,
    product: item.product,
    quantity: item.quantity,
  }
}

function normalizeGuestCart(items) {
  if (!Array.isArray(items)) return []

  return items
    .filter((item) => item?.product?.id && Number(item.quantity) > 0)
    .map((item) => ({
      cartItemId: `guest-${item.product.id}`,
      product: item.product,
      quantity: Number(item.quantity),
    }))
}

export function StoreProvider({ children, token }) {
  const [cart, setCart] = useState(() =>
    token
      ? []
      : normalizeGuestCart(readStoredJson(GUEST_CART_STORAGE_KEY, [])),
  )
  const [wishlistIds, setWishlistIds] = useState(() =>
    readStoredJson(WISHLIST_STORAGE_KEY, [101, 102, 103]),
  )
  const [isCartLoading, setIsCartLoading] = useState(Boolean(token))
  const [cartError, setCartError] = useState('')

  useEffect(() => {
    if (!token) return undefined

    const controller = new AbortController()

    getUserCart(token, controller.signal)
      .then((response) => {
        if (!controller.signal.aborted) {
          setCart(
            Array.isArray(response.data)
              ? response.data.map(normalizeApiCartItem)
              : [],
          )
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) setCartError(error.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsCartLoading(false)
      })

    return () => controller.abort()
  }, [token])

  useEffect(() => {
    if (token) return

    try {
      window.localStorage.setItem(
        GUEST_CART_STORAGE_KEY,
        JSON.stringify(
          cart.map(({ product, quantity }) => ({ product, quantity })),
        ),
      )
    } catch {
      // Ignore storage quota errors
    }
  }, [cart, token])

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

  async function addItem(product, quantityToAdd = 1) {
    if (product.stock < 1) return false
    const quantity = Math.max(1, quantityToAdd)
    setCartError('')

    try {
      if (token) {
        const response = await addUserCartItem(token, product.id, quantity)
        const updatedItem = normalizeApiCartItem(response.data)
        setCart((currentCart) => [
          ...currentCart.filter(
            (item) => item.cartItemId !== updatedItem.cartItemId,
          ),
          updatedItem,
        ])
        return true
      }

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
          {
            cartItemId: `guest-${product.id}`,
            product,
            quantity: Math.min(quantity, product.stock || 99),
          },
        ]
      })
      return true
    } catch (error) {
      setCartError(error.message)
      return false
    }
  }

  async function updateItemQuantity(cartItemId, quantity) {
    if (quantity < 1) return
    setCartError('')

    if (token) {
      try {
        const response = await updateUserCartItem(token, cartItemId, quantity)
        const updatedItem = normalizeApiCartItem(response.data)
        setCart((currentCart) =>
          currentCart.map((item) =>
            item.cartItemId === cartItemId ? updatedItem : item,
          ),
        )
      } catch (error) {
        setCartError(error.message)
      }
      return
    }

    setCart((currentCart) =>
      currentCart.map((item) =>
        item.cartItemId === cartItemId ? { ...item, quantity } : item,
      ),
    )
  }

  async function removeItem(cartItemId) {
    setCartError('')

    if (token) {
      try {
        await removeUserCartItem(token, cartItemId)
      } catch (error) {
        setCartError(error.message)
        return
      }
    }

    setCart((currentCart) =>
      currentCart.filter((item) => item.cartItemId !== cartItemId),
    )
  }

  async function clearCart() {
    if (token) {
      try {
        await clearUserCart(token)
      } catch (error) {
        setCartError(error.message)
        return
      }
    }
    setCart([])
  }

  async function checkout(shippingAddress) {
    if (!token) throw new Error('Masuk ke akun terlebih dahulu untuk checkout.')

    setCartError('')
    try {
      const response = await checkoutUserCart(token, shippingAddress)
      setCart([])
      return response.data
    } catch (error) {
      setCartError(error.message)
      throw error
    }
  }

  function clearCartError() {
    setCartError('')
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
    cartError,
    checkout,
    clearCart,
    clearCartError,
    isCartLoading,
    removeItem,
    toggleWishlist,
    updateItemQuantity,
    wishlistIds,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}
