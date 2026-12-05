import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import apiClient, { getApiErrorMessage } from './apiClient'
import { useAuth } from './AuthContext'

const GUEST_CART_STORAGE_KEY = 'perfume_store_guest_cart'
const COMPARE_STORAGE_KEY = 'aromatic_compare_products'
const MAX_COMPARE_ITEMS = 3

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

// Membuat Context keranjang, favorit, dan perbandingan produk
const CartContext = createContext(null)

export function CartProvider({ children }) {
  const queryClient = useQueryClient()
  const auth = useAuth()
  const isAuthenticated = Boolean(auth?.isAuthenticated)
  const userId = auth?.user?.id || 'guest'

  const [guestCart, setGuestCart] = useState(() =>
    normalizeGuestCart(readStoredJson(GUEST_CART_STORAGE_KEY, [])),
  )
  const [compareProducts, setCompareProducts] = useState(() => {
    const stored = readStoredJson(COMPARE_STORAGE_KEY, [])
    return Array.isArray(stored)
      ? stored.filter((item) => item?.id).slice(0, MAX_COMPARE_ITEMS)
      : []
  })
  const [compareNotice, setCompareNotice] = useState('')
  const [cartError, setCartError] = useState('')

  // Mengambil keranjang dari API hanya ketika pengguna sudah login
  const {
    data: apiCart = [],
    isLoading: isApiCartLoading,
  } = useQuery({
    queryKey: ['cart', userId],
    queryFn: async () => {
      const res = await apiClient.get('/cart')
      return Array.isArray(res.data?.data)
        ? res.data.data.map(normalizeApiCartItem)
        : []
    },
    enabled: isAuthenticated,
  })

  // Menyimpan keranjang tamu ke localStorage
  useEffect(() => {
    if (isAuthenticated) return

    try {
      window.localStorage.setItem(
        GUEST_CART_STORAGE_KEY,
        JSON.stringify(
          guestCart.map(({ product, quantity }) => ({ product, quantity })),
        ),
      )
    } catch {
      // Abaikan error penyimpanan browser
    }
  }, [guestCart, isAuthenticated])

  // Menyimpan daftar bandingkan produk ke localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(
        COMPARE_STORAGE_KEY,
        JSON.stringify(compareProducts),
      )
    } catch {
      // Abaikan error penyimpanan browser
    }
  }, [compareProducts])

  useEffect(() => {
    if (!compareNotice) return undefined
    const timer = window.setTimeout(() => setCompareNotice(''), 3000)
    return () => window.clearTimeout(timer)
  }, [compareNotice])

  const cart = isAuthenticated ? apiCart : guestCart
  const isCartLoading = isAuthenticated ? isApiCartLoading : false
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0)

  // Menambahkan produk ke keranjang
  const addItem = useCallback(
    async (product, quantityToAdd = 1) => {
      if (!product || product.stock < 1) return false
      const quantity = Math.max(1, quantityToAdd)
      setCartError('')

      try {
        if (isAuthenticated) {
          await apiClient.post('/cart', {
            product_id: product.id,
            quantity,
          })
          await queryClient.invalidateQueries({ queryKey: ['cart', userId] })
          toast.success(`${product.name} ditambahkan ke keranjang.`)
          return true
        }

        setGuestCart((currentCart) => {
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
        toast.success(`${product.name} ditambahkan ke keranjang.`)
        return true
      } catch (error) {
        const message = getApiErrorMessage(error, 'Gagal menambahkan ke keranjang.')
        setCartError(message)
        toast.error(message)
        return false
      }
    },
    [isAuthenticated, queryClient, userId],
  )

  // Memperbarui jumlah item di keranjang
  const updateItemQuantity = useCallback(
    async (cartItemId, quantity) => {
      if (quantity < 1) return
      setCartError('')

      if (isAuthenticated) {
        try {
          await apiClient.put(`/cart/${cartItemId}`, { quantity })
          await queryClient.invalidateQueries({ queryKey: ['cart', userId] })
        } catch (error) {
          const message = getApiErrorMessage(error, 'Gagal memperbarui keranjang.')
          setCartError(message)
          toast.error(message)
        }
        return
      }

      setGuestCart((currentCart) =>
        currentCart.map((item) =>
          item.cartItemId === cartItemId ? { ...item, quantity } : item,
        ),
      )
    },
    [isAuthenticated, queryClient, userId],
  )

  // Menghapus satu item dari keranjang
  const removeItem = useCallback(
    async (cartItemId) => {
      setCartError('')

      if (isAuthenticated) {
        try {
          await apiClient.delete(`/cart/${cartItemId}`)
          await queryClient.invalidateQueries({ queryKey: ['cart', userId] })
          toast.success('Produk dihapus dari keranjang.')
        } catch (error) {
          const message = getApiErrorMessage(error, 'Gagal menghapus item keranjang.')
          setCartError(message)
          toast.error(message)
        }
        return
      }

      setGuestCart((currentCart) =>
        currentCart.filter((item) => item.cartItemId !== cartItemId),
      )
    },
    [isAuthenticated, queryClient, userId],
  )

  // Mengosongkan seluruh keranjang
  const clearCart = useCallback(async () => {
    if (isAuthenticated) {
      try {
        await apiClient.delete('/cart')
        await queryClient.invalidateQueries({ queryKey: ['cart', userId] })
      } catch (error) {
        const message = getApiErrorMessage(error, 'Gagal mengosongkan keranjang.')
        setCartError(message)
        toast.error(message)
      }
      return
    }

    setGuestCart([])
  }, [isAuthenticated, queryClient, userId])

  const clearCartError = useCallback(() => {
    setCartError('')
  }, [])

  const toggleCompare = useCallback((product) => {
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
  }, [])

  const removeCompare = useCallback((productId) => {
    setCompareNotice('')
    setCompareProducts((current) =>
      current.filter((item) => item.id !== productId),
    )
  }, [])

  const clearCompare = useCallback(() => {
    setCompareNotice('')
    setCompareProducts([])
  }, [])

  return (
    <CartContext.Provider
      value={{
        addItem,
        cart,
        cartCount,
        cartError,
        clearCart,
        clearCartError,
        clearCompare,
        compareNotice,
        compareProducts,
        isCartLoading,
        removeCompare,
        removeItem,
        toggleCompare,
        updateItemQuantity,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

// Hook untuk mengakses CartContext
// eslint-disable-next-line react-refresh/only-export-components
export const useCart = () => useContext(CartContext)
