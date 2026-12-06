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
const COMPARE_STORAGE_KEY = 'aromatic_compare_products'
const MAX_COMPARE_ITEMS = 2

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

export function StoreProvider({
  children,
  isAdmin = false,
  isCustomerSession = false,
  token,
}) {
  const [cart, setCart] = useState(() =>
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
  const [isCartLoading, setIsCartLoading] = useState(
    Boolean(token && !isAdmin && isCustomerSession),
  )
  const [cartError, setCartError] = useState('')

  useEffect(() => {
    if (!token || isAdmin || !isCustomerSession) return undefined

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
  }, [isAdmin, isCustomerSession, token])

  useEffect(() => {
    if (token || isAdmin) return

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
  }, [cart, isAdmin, token])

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

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0)

  async function addItem(product, quantityToAdd = 1) {
    if (isAdmin || product.stock < 1) return false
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
    if (isAdmin || quantity < 1) return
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
    if (isAdmin) return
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
    if (isAdmin) return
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

  async function checkout(checkoutPayload) {
    if (isAdmin) {
      throw new Error('Akun admin tidak dapat melakukan pembelian atau checkout.')
    }
    if (!token) throw new Error('Masuk ke akun terlebih dahulu untuk checkout.')

    const isDirect =
      typeof checkoutPayload === 'object' &&
      Array.isArray(checkoutPayload?.items) &&
      checkoutPayload.items.length > 0

    setCartError('')
    try {
      const response = await checkoutUserCart(token, checkoutPayload)
      if (!isDirect) {
        setCart([])
      }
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
    if (isAdmin) return
    setWishlistIds((currentIds) =>
      currentIds.includes(productId)
        ? currentIds.filter((id) => id !== productId)
        : [...currentIds, productId],
    )
  }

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

  function removeCompare(productId) {
    setCompareNotice('')
    setCompareProducts((current) =>
      current.filter((item) => item.id !== productId),
    )
  }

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
