import { useEffect, useState } from 'react'
import { useCart } from './CartContext'
import { StoreContext } from './CartState'

const WISHLIST_STORAGE_KEY = 'perfume_store_wishlist'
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

function StoreProvider({
  children,
  isAdmin = false,
  isCustomerSession = false,
  token,
  userId,
}) {
  const wishlistKey = WISHLIST_STORAGE_KEY + ':' + (userId || 'guest')
  const compareKey = COMPARE_STORAGE_KEY + ':' + (userId || 'guest')
  const cartApi = useCart()
  const [wishlistIds, setWishlistIds] = useState(() =>
    readStoredJson(wishlistKey, []),
  )
  const [compareProducts, setCompareProducts] = useState(() => {
    const stored = readStoredJson(compareKey, [])
    return Array.isArray(stored)
      ? stored.filter((item) => item?.id).slice(0, MAX_COMPARE_ITEMS)
      : []
  })
  const [compareNotice, setCompareNotice] = useState('')
  const [cartError, setCartError] = useState('')

  useEffect(() => {
    try {
      window.localStorage.setItem(
        wishlistKey,
        JSON.stringify(wishlistIds),
      )
    } catch {
      // Ignore storage quota errors
    }
  }, [wishlistIds, wishlistKey])

  useEffect(() => {
    try {
      window.localStorage.setItem(
        compareKey,
        JSON.stringify(compareProducts),
      )
    } catch {
      // Ignore storage quota errors
    }
  }, [compareProducts, compareKey])

  useEffect(() => {
    if (!compareNotice) return undefined
    const timer = window.setTimeout(() => setCompareNotice(''), 3000)
    return () => window.clearTimeout(timer)
  }, [compareNotice])

  const cart = token && !isAdmin && isCustomerSession
    ? cartApi.serverCart.map(normalizeApiCartItem)
    : []
  const isCartLoading = Boolean(token && !isAdmin && isCustomerSession && cartApi.isServerCartLoading)
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0)

  // Fungsi addItem menangani satu langkah pada fitur terkait.
async function addItem(product, quantityToAdd = 1) {
    if (!token || !isCustomerSession) { setCartError('Silakan login terlebih dahulu.'); return false }
    if (isAdmin || product.stock < 1) return false
    const quantity = Math.max(1, quantityToAdd)
    setCartError('')

    try {
      await cartApi.addUserCartItem({ productId: product.id, quantity })
      return true
    } catch (error) {
      setCartError(error.message)
      return false
    }
  }

  // Fungsi updateItemQuantity menangani satu langkah pada fitur terkait.
async function updateItemQuantity(cartItemId, quantity) {
    if (!token || !isCustomerSession) { setCartError('Silakan login terlebih dahulu.'); return false }
    if (isAdmin || quantity < 1) return false
    setCartError('')

    try {
      await cartApi.updateUserCartItem({ itemId: cartItemId, quantity })
      return true
    } catch (error) {
      setCartError(error.message)
      return false
    }
  }

  // Fungsi removeItem menangani satu langkah pada fitur terkait.
async function removeItem(cartItemId) {
    if (!token || !isCustomerSession) { setCartError('Silakan login terlebih dahulu.'); return false }
    if (isAdmin) return false
    setCartError('')

    try {
      await cartApi.removeUserCartItem(cartItemId)
      return true
    } catch (error) {
      setCartError(error.message)
      return false
    }
  }

  // Fungsi clearCart menangani satu langkah pada fitur terkait.
  async function clearCart() {
    if (!token || !isCustomerSession) { setCartError('Silakan login terlebih dahulu.'); return false }
    if (isAdmin) return
    try {
      await cartApi.clearUserCart()
      return true
    } catch (error) {
      setCartError(error.message)
      return false
    }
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
