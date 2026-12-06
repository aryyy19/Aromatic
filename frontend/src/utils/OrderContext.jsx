import { createContext, useContext, useMemo } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import apiClient from './apiClient'
import toast from 'react-hot-toast'

// Gunakan kode ENUM sebagai nilai dan nama yang mudah dibaca sebagai label.
// eslint-disable-next-line react-refresh/only-export-components
export const PAYMENT_OPTIONS = [
  { id: 'qris', label: 'QRIS', description: 'Scan QR dari e-wallet atau m-banking' },
  { id: 'transfer_bank', label: 'Transfer Bank', description: 'Verifikasi manual via rekening toko' },
]

// Tampilkan label pembayaran tanpa mengubah nilai asli dari API.
// eslint-disable-next-line react-refresh/only-export-components
export function getPaymentMethodLabel(paymentMethod) {
  return PAYMENT_OPTIONS.find((option) => option.id === paymentMethod)?.label || paymentMethod || '-'
}

// Ambil pesanan sesuai halaman dan endpoint backend.
async function getUserOrders(token, pageOrSignal = 1, maybeSignal) {
  const page = typeof pageOrSignal === 'number' ? pageOrSignal : 1
  const signal = typeof pageOrSignal === 'object' ? pageOrSignal : maybeSignal
  const response = await apiClient.get(`/orders?page=${page}`, { signal, headers: { Authorization: `Bearer ${token}` } })
  return response.data
}

// Jalankan request untuk detail atau daftar pesanan admin.
async function adminOrderRequest(path, { data, method = 'GET', params, signal, token } = {}) {
  const response = await apiClient.request({ url: path, data, method, params, signal, headers: { Authorization: `Bearer ${token}` } })
  return response.data
}

// Context pesanan memuat data user/admin dan mengubah status pesanan admin.
const OrderContext = createContext(null)
// eslint-disable-next-line react-refresh/only-export-components
export const useOrders = () => useContext(OrderContext)

export function OrderProvider({ children, token, enabled = false }) {
  const queryClient = useQueryClient()
  const ordersQuery = useQuery({
    queryKey: ['userOrders', token, 1],
    queryFn: ({ signal, queryKey }) => getUserOrders(queryKey[1], queryKey[2], signal),
    enabled: Boolean(token && enabled),
  })

  // Ubah status dan segarkan daftar serta rincian pesanan.
  const updateStatus = useMutation({
    mutationFn: ({ orderId, status }) => adminOrderRequest(`/admin/orders/${orderId}/status`, { data: { status }, method: 'PATCH', token }),
    onSuccess: () => {
      // Segarkan daftar pesanan sesudah perubahan status tersimpan.
      queryClient.invalidateQueries({ queryKey: ['adminOrders'] })
      queryClient.invalidateQueries({ queryKey: ['adminOrder'] })
      toast.success('Status pesanan berhasil diperbarui.')
    },
    onError: (error) => toast.error(error.message || 'Gagal memperbarui status pesanan.'),
  })

  const value = useMemo(() => ({
    userOrders: ordersQuery.data?.data || [],
    isLoading: ordersQuery.isLoading,
    getUserOrders: (currentToken, page, signal) => queryClient.fetchQuery({
      queryKey: ['userOrders', currentToken, typeof page === 'number' ? page : 1],
      queryFn: ({ signal: querySignal, queryKey }) => getUserOrders(queryKey[1], queryKey[2], signal || querySignal),
      staleTime: 0,
    }),
    getAdminOrders: (filters, signal) => queryClient.fetchQuery({
      queryKey: ['adminOrders', token, filters],
      queryFn: ({ signal: querySignal }) => adminOrderRequest('/admin/orders', { params: { page: filters.page || 1, status: filters.status }, signal: signal || querySignal, token }),
      staleTime: 0,
    }),
    getAdminOrder: (orderId, signal) => queryClient.fetchQuery({
      queryKey: ['adminOrder', token, orderId],
      queryFn: ({ signal: querySignal }) => adminOrderRequest(`/admin/orders/${orderId}`, { signal: signal || querySignal, token }),
      staleTime: 0,
    }),
    updateAdminOrderStatus: ({ orderId, status }) => updateStatus.mutateAsync({ orderId, status }),
  }), [ordersQuery.data, ordersQuery.isLoading, queryClient, token, updateStatus])

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>
}
