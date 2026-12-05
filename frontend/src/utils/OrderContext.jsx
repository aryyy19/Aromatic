import { createContext, useCallback, useContext } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import apiClient from './apiClient'
import { useAuth } from './AuthContext'

// Membuat Context pesanan untuk user dan admin
const OrderContext = createContext(null)

export function OrderProvider({ children }) {
  const queryClient = useQueryClient()
  const auth = useAuth()
  const userId = auth?.user?.id || 'guest'

  // Mengambil riwayat pesanan milik user yang sedang login
  const getOrders = useCallback(async (page = 1) => {
    const res = await apiClient.get('/orders', {
      params: { page },
    })
    return res.data
  }, [])

  // Mengambil detail pesanan user berdasarkan ID
  const getOrderById = useCallback(async (orderId) => {
    const res = await apiClient.get(`/orders/${orderId}`)
    return res.data?.data
  }, [])

  // Proses checkout keranjang atau pembelian langsung (qris / transfer_bank)
  const checkout = useCallback(
    async (payload) => {
      if (!auth?.isAuthenticated) {
        throw new Error('Masuk ke akun terlebih dahulu untuk checkout.')
      }

      const isStringPayload = typeof payload === 'string'
      const shippingAddress = isStringPayload ? payload : payload?.shippingAddress
      const paymentMethod = isStringPayload
        ? 'qris'
        : payload?.paymentMethod || 'qris'
      const items =
        !isStringPayload &&
        Array.isArray(payload?.items) &&
        payload.items.length > 0
          ? payload.items
          : undefined

      const res = await apiClient.post('/checkout', {
        payment_method: paymentMethod,
        shipping_address: shippingAddress,
        ...(items ? { items } : {}),
      })

      // Perbarui cache keranjang, pesanan, produk, dan statistik setelah checkout berhasil
      if (!items) {
        await queryClient.invalidateQueries({ queryKey: ['cart', userId] })
      }
      await queryClient.invalidateQueries({ queryKey: ['orders'] })
      await queryClient.invalidateQueries({ queryKey: ['products'] })
      await queryClient.invalidateQueries({ queryKey: ['admin-orders'] })
      await queryClient.invalidateQueries({ queryKey: ['admin-stats'] })
      await queryClient.invalidateQueries({ queryKey: ['admin-products'] })

      return res.data?.data
    },
    [auth?.isAuthenticated, queryClient, userId],
  )

  // Mengambil ringkasan statistik toko untuk dashboard admin
  const getAdminStats = useCallback(async () => {
    const res = await apiClient.get('/admin/stats')
    return res.data?.data
  }, [])

  // Mengambil daftar pesanan untuk admin dengan filter status & pagination
  const getAdminOrders = useCallback(async (filters = {}) => {
    const res = await apiClient.get('/admin/orders', {
      params: {
        page: filters.page || 1,
        status: filters.status || undefined,
      },
    })
    return res.data
  }, [])

  // Mengambil detail pesanan untuk admin
  const getAdminOrderById = useCallback(async (orderId) => {
    const res = await apiClient.get(`/admin/orders/${orderId}`)
    return res.data?.data
  }, [])

  // Memperbarui status pesanan oleh admin
  const updateOrderStatus = useMutation({
    mutationFn: async ({ orderId, status }) => {
      const res = await apiClient.patch(`/admin/orders/${orderId}/status`, {
        status,
      })
      return res.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] })
      queryClient.invalidateQueries({ queryKey: ['admin-order'] })
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] })
      queryClient.invalidateQueries({ queryKey: ['orders'] })
    },
  })

  return (
    <OrderContext.Provider
      value={{
        checkout,
        getAdminOrderById,
        getAdminOrders,
        getAdminStats,
        getOrderById,
        getOrders,
        updateOrderStatus,
      }}
    >
      {children}
    </OrderContext.Provider>
  )
}

// Hook untuk mengakses OrderContext
// eslint-disable-next-line react-refresh/only-export-components
export const useOrders = () => useContext(OrderContext)
