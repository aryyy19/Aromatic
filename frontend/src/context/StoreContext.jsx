import { useEffect, useState } from 'react'
import { useCart } from '../utils/CartContext'
import { StoreContext } from '../utils/CartState'

const WISHLIST_STORAGE_KEY = 'perfume_store_wishlist'
const GUEST_CART_STORAGE_KEY = 'perfume_store_guest_cart'
const COMPARE_STORAGE_KEY = 'aromatic_compare_products'
const MAX_COMPARE_ITEMS = 2

// Fungsi readStoredJson menangani satu langkah pada fitur terkait.
function readStoredJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

// Fungsi normalizeApiCartItem menangani satu langkah pada fitur terkait.
function normalizeApiCartItem(item) {
  return {
    cartItemId: item.id,
    product: item.product,
    quantity: item.quantity,
  }
}

// Fungsi normalizeGuestCart menangani satu langkah pada fitur terkait.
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

function StoreProvider({
  children,
  isAdmin = false,
  isCustomerSession = false,
  token,
}) {
  const cartApi = useCart()
  const [localCart, setCart] = useState(() =>
    token || isAdmin
      ? []
      : normalizeGuestCart(readStoredJson(GUEST_CART_STORAGE_KEY, [])),
  )
  const [wishlistIds, setWishlistIds] = useState(() =>
    readStoredJson(WISHLIST_STORAGE_KEY, [101, 102, 103]),
  )
  const [compareProducts, setCompareProducts] = useState(() => {
    const stored = readStoredJson(COMPARE_STORAGE_KEY, [])
    return Array.isArray(stored)
      ? stored.filter((item) => item?.id).slice(0, MAX_COMPARE_ITEMS)
      : []
  })
  const [compareNotice, setCompareNotice] = useState('')
  const [cartError, setCartError] = useState('')

  useEffect(() => {
    if (token || isAdmin) return

    try {
      window.localStorage.setItem(
        GUEST_CART_STORAGE_KEY,
        JSON.stringify(
        localCart.map(({ product, quantity }) => ({ product, quantity })),
        ),
      )
    } catch {
      // Ignore storage quota errors
    }
  }, [localCart, isAdmin, token])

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

  useEffect(() => {
    try {
      window.localStorage.setItem(
        COMPARE_STORAGE_KEY,
        JSON.stringify(compareProducts),
      )
    } catch {
      // Ignore storage quota errors
    }
  }, [compareProducts])

  useEffect(() => {
    if (!compareNotice) return undefined
    const timer = window.setTimeout(() => setCompareNotice(''), 3000)
    return () => window.clearTimeout(timer)
  }, [compareNotice])

  const cart = token && !isAdmin && isCustomerSession
    ? cartApi.serverCart.map(normalizeApiCartItem)
    : localCart
  const isCartLoading = Boolean(token && !isAdmin && isCustomerSession && cartApi.isServerCartLoading)
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0)

  // Fungsi addItem menangani satu langkah pada fitur terkait.
async function addItem(product, quantityToAdd = 1) {
    if (isAdmin || product.stock < 1) return false
    const quantity = Math.max(1, quantityToAdd)
    setCartError('')

    try {
      if (token) {
        const response = await cartApi.addUserCartItem({ productId: product.id, quantity })
        void response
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

  // Fungsi updateItemQuantity menangani satu langkah pada fitur terkait.
async function updateItemQuantity(cartItemId, quantity) {
    if (isAdmin || quantity < 1) return
    setCartError('')

    if (token) {
      try {
        await cartApi.updateUserCartItem({ itemId: cartItemId, quantity })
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

  // Fungsi removeItem menangani satu langkah pada fitur terkait.
async function removeItem(cartItemId) {
    if (isAdmin) return
    setCartError('')

    if (token) {
      try {
        await cartApi.removeUserCartItem(cartItemId)
      } catch (error) {
        setCartError(error.message)
        return
      }
    }

    setCart((currentCart) =>
      currentCart.filter((item) => item.cartItemId !== cartItemId),
    )
  }

  // Fungsi clearCart menangani satu langkah pada fitur terkait.
  async function clearCart() {
    if (isAdmin) return
    if (token) {
      try {
        await cartApi.clearUserCart()
      } catch (error) {
        setCartError(error.message)
        return
      }
    }
    setCart([])
  }

  // Fungsi checkout menangani satu langkah pada fitur terkait.
async function checkout(checkoutPayload) {
    if (isAdmin) {
      throw new Error('Akun admin tidak dapat melakukan pembelian atau checkout.')
    }
    if (!token) throw new Error('Masuk ke akun terlebih dahulu untuk checkout.')

    setCartError('')
    try {
      const response = await cartApi.checkoutUserCart(checkoutPayload)
      return response.data
    } catch (error) {
      setCartError(error.message)
      throw error
    }
  }

  // Fungsi clearCartError menangani satu langkah pada fitur terkait.
function clearCartError() {
    setCartError('')
  }

  // Fungsi toggleWishlist menangani satu langkah pada fitur terkait.
function toggleWishlist(productId) {
    if (isAdmin) return
    setWishlistIds((currentIds) =>
      currentIds.includes(productId)
        ? currentIds.filter((id) => id !== productId)
        : [...currentIds, productId],
    )
  }

  // Fungsi toggleCompare menangani satu langkah pada fitur terkait.
function toggleCompare(product) {
    if (!product?.id) return
    setCompareProducts((current) => {
      const exists = current.some((item) => item.id === product.id)
      if (exists) {
        setCompareNotice('')
        return current.filter((item) => item.id !== product.id)
      }
      if (current.length >= MAX_COMPARE_ITEMS) {
        setCompareNotice(`Maksimal ${MAX_COMPARE_ITEMS} produk untuk dibandingkan.`)
        return current
      }
      setCompareNotice('')
      return [...current, product]
    })
  }

  // Fungsi selectForCompare menangani satu langkah pada fitur terkait.
function selectForCompare(product) {
    if (!product?.id) return
    setCompareNotice('')
    setCompareProducts((current) => {
      if (current.some((item) => item.id === product.id)) {
        return current
      }
      if (current.length >= MAX_COMPARE_ITEMS) {
        return [...current.slice(1), product]
      }
      return [...current, product]
    })
  }

  // Fungsi removeCompare menangani satu langkah pada fitur terkait.
function removeCompare(productId) {
    setCompareNotice('')
    setCompareProducts((current) =>
      current.filter((item) => item.id !== productId),
    )
  }

  // Fungsi clearCompare menangani satu langkah pada fitur terkait.
function clearCompare() {
    setCompareNotice('')
    setCompareProducts([])
  }

  const value = {
    addItem,
    cart,
    cartCount,
    cartError,
    checkout,
    clearCart,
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
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export { StoreProvider }
