import { createContext, useContext, useMemo } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import apiClient from './apiClient'

// Ambil isi cart dari API Laravel.
async function getUserCart(token, signal) {
  const response = await apiClient.get('/cart', { signal, headers: { Authorization: `Bearer ${token}` } })
  return response.data
}

// Perbarui cart melalui endpoint yang sesuai.
async function updateCartRequest(path, { data, method = 'GET', token } = {}) {
  const response = await apiClient.request({ url: path, data, method, headers: { Authorization: `Bearer ${token}` } })
  return response.data
}

// Checkout cart dengan dukungan checkout langsung.
function checkoutPayload(payload) {
  const isStringPayload = typeof payload === 'string'
  const shippingAddress = isStringPayload ? payload : payload?.shippingAddress
  // Kirim nomor sebagai teks supaya awalan 0 dan +62 tetap utuh.
  const phoneNumber = isStringPayload ? '' : payload?.phoneNumber?.trim() || ''
  const recipientName = isStringPayload ? '' : payload?.recipientName?.trim() || ''
  // Gunakan kode ENUM; dukungan payload alamat lama tetap memakai QRIS.
  const paymentMethod = isStringPayload ? 'qris' : payload?.paymentMethod || 'qris'
  // Catatan pesanan dikirim terpisah dari alamat sesuai kolom notes.
  const notes = isStringPayload ? null : payload?.notes?.trim() || null
  const items = !isStringPayload && Array.isArray(payload?.items) && payload.items.length > 0 ? payload.items : undefined
  const cartItemIds = !isStringPayload && Array.isArray(payload?.cartItemIds) ? payload.cartItemIds : undefined
  return { payment_method: paymentMethod, recipient_name: recipientName, shipping_address: shippingAddress, phone_number: phoneNumber, notes, ...(items ? { items } : {}), ...(cartItemIds ? { cart_item_ids: cartItemIds } : {}) }
}

// Sediakan operasi cart API dalam bentuk context dan mutation React Query.
const CartContext = createContext(null)
// eslint-disable-next-line react-refresh/only-export-components
export const useCart = () => useContext(CartContext)

export function CartProvider({ children, token, enabled = false }) {
  const queryClient = useQueryClient()
  const cartQuery = useQuery({
    queryKey: ['userCart', token],
    queryFn: ({ signal, queryKey }) => getUserCart(queryKey[1], signal),
    enabled: Boolean(token && enabled),
  })

  // Setelah perubahan cart, ambil kembali data terbaru dari backend.
  // Tandai cache cart agar data terbaru diambil setelah mutation selesai.
  const refreshCart = () => queryClient.invalidateQueries({ queryKey: ['userCart', token] })
  const addItem = useMutation({ mutationFn: ({ productId, quantity }) => updateCartRequest('/cart', { data: { product_id: productId, quantity }, method: 'POST', token }), onSuccess: refreshCart })
  const updateItem = useMutation({ mutationFn: ({ itemId, quantity }) => updateCartRequest(`/cart/${itemId}`, { data: { quantity }, method: 'PUT', token }), onSuccess: refreshCart })
  const removeItem = useMutation({ mutationFn: (itemId) => updateCartRequest(`/cart/${itemId}`, { method: 'DELETE', token }), onSuccess: refreshCart })
  const clearItems = useMutation({ mutationFn: () => updateCartRequest('/cart', { method: 'DELETE', token }), onSuccess: refreshCart })
  const checkout = useMutation({ mutationFn: (payload) => updateCartRequest('/checkout', { data: checkoutPayload(payload), method: 'POST', token }), onSuccess: refreshCart })

  const value = useMemo(() => ({
    serverCart: cartQuery.data?.data || [],
    isServerCartLoading: cartQuery.isLoading,
    addUserCartItem: (data) => addItem.mutateAsync(data),
    updateUserCartItem: (data) => updateItem.mutateAsync(data),
    removeUserCartItem: (itemId) => removeItem.mutateAsync(itemId),
    clearUserCart: () => clearItems.mutateAsync(),
    checkoutUserCart: (payload) => checkout.mutateAsync(payload),
    refreshCart: () => queryClient.invalidateQueries({ queryKey: ['userCart', token] }),
  }), [cartQuery.data, cartQuery.isLoading, addItem, updateItem, removeItem, clearItems, checkout, queryClient, token])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
