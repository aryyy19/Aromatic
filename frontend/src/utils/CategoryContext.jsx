import { createContext, useContext, useMemo } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import apiClient from './apiClient'
import toast from 'react-hot-toast'

// Ambil dan periksa daftar kategori dari API toko.
async function getCategories(signal) {
  const response = await apiClient.get('/categories', { signal })
  return Array.isArray(response.data?.data) ? response.data.data : []
}

// Kirim request kategori admin dengan token sesi aktif.
async function adminCategoryRequest(path, { data, method = 'GET', signal, token } = {}) {
  const response = await apiClient.request({ url: path, data, method, signal, headers: { Authorization: `Bearer ${token}` } })
  return response.data
}

// Context kategori memuat kategori toko dan operasi CRUD kategori admin.
const CategoryContext = createContext(null)
// eslint-disable-next-line react-refresh/only-export-components
export const useCategories = () => useContext(CategoryContext)

export function CategoryProvider({ children }) {
  const queryClient = useQueryClient()

  // Simpan kategori baru atau perubahan kategori yang ada.
  const saveCategory = useMutation({
    mutationFn: ({ token, name, categoryId }) => adminCategoryRequest(categoryId ? `/admin/categories/${categoryId}` : '/admin/categories', { data: { name }, method: categoryId ? 'PUT' : 'POST', token }),
    onSuccess: () => {
      // Segarkan daftar kategori setelah penyimpanan berhasil.
      queryClient.invalidateQueries({ queryKey: ['categories'] })
      queryClient.invalidateQueries({ queryKey: ['adminCategories'] })
      toast.success('Kategori berhasil disimpan.')
    },
    onError: (error) => toast.error(error.message || 'Gagal menyimpan kategori.'),
  })

  // Hapus kategori lalu segarkan daftar kategori.
  const deleteCategory = useMutation({
    mutationFn: ({ token, categoryId }) => adminCategoryRequest(`/admin/categories/${categoryId}`, { method: 'DELETE', token }),
    onSuccess: () => {
      // Segarkan daftar kategori setelah penghapusan berhasil.
      queryClient.invalidateQueries({ queryKey: ['categories'] })
      queryClient.invalidateQueries({ queryKey: ['adminCategories'] })
      toast.success('Kategori berhasil dihapus.')
    },
    onError: (error) => toast.error(error.message || 'Gagal menghapus kategori.'),
  })

  const value = useMemo(() => ({
    categories: [],
    adminCategories: [],
    isLoading: false,
    // CatalogProvider sudah menyimpan daftar kategori dengan useQuery.
    getCategories,
    getAdminCategories: (token, signal) => queryClient.fetchQuery({
      queryKey: ['adminCategories', token],
      queryFn: ({ signal: querySignal }) => adminCategoryRequest('/admin/categories', { signal: signal || querySignal, token }),
      staleTime: 0,
    }),
    loadAdminCategories: (token, signal) => queryClient.fetchQuery({
      queryKey: ['adminCategories', token],
      queryFn: ({ signal: querySignal }) => adminCategoryRequest('/admin/categories', { signal: signal || querySignal, token }),
      staleTime: 0,
    }),
    saveCategory: saveCategory.mutateAsync,
    deleteCategory: deleteCategory.mutateAsync,
  }), [saveCategory, deleteCategory, queryClient])

  return <CategoryContext.Provider value={value}>{children}</CategoryContext.Provider>
}
