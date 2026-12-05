import { createContext, useContext } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import apiClient from './apiClient'
import { useAuth } from './AuthContext'

// Membuat Context kategori
const CategoryContext = createContext(null)

export function CategoryProvider({ children }) {
  const queryClient = useQueryClient()
  const auth = useAuth()
  const isAdmin = Boolean(auth?.isAdmin)

  // Mengambil daftar kategori publik melalui React Query
  const {
    data: categories = [],
    isLoading: isCategoriesLoading,
    isError: isCategoriesError,
  } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await apiClient.get('/categories')
      return Array.isArray(res.data?.data) ? res.data.data : []
    },
  })

  // Mengambil daftar kategori khusus admin hanya ketika user berperan admin
  const {
    data: adminCategories = [],
    isLoading: isAdminCategoriesLoading,
    isError: isAdminCategoriesError,
    error: adminCategoriesError,
    refetch: refetchAdminCategories,
  } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: async () => {
      const res = await apiClient.get('/admin/categories')
      return Array.isArray(res.data?.data) ? res.data.data : []
    },
    enabled: isAdmin,
  })

  // Fungsi langsung untuk mengambil seluruh kategori publik
  const getCategories = async () => {
    const res = await apiClient.get('/categories')
    return Array.isArray(res.data?.data) ? res.data.data : []
  }

  // Mengambil detail kategori berdasarkan ID atau slug
  const getCategoryById = async (id) => {
    const res = await apiClient.get(`/categories/${encodeURIComponent(id)}`)
    return res.data?.data
  }

  const getCategoryBySlug = getCategoryById

  // Menambahkan kategori baru (admin)
  const addCategory = async (name) => {
    const res = await apiClient.post('/admin/categories', { name })
    await queryClient.invalidateQueries({ queryKey: ['categories'] })
    await queryClient.invalidateQueries({ queryKey: ['admin-categories'] })
    return res.data
  }

  // Memperbarui nama kategori (admin)
  const updateCategory = async (id, name) => {
    const res = await apiClient.put(`/admin/categories/${id}`, { name })
    await queryClient.invalidateQueries({ queryKey: ['categories'] })
    await queryClient.invalidateQueries({ queryKey: ['admin-categories'] })
    return res.data
  }

  // Menghapus kategori (admin)
  const deleteCategory = useMutation({
    mutationFn: async (id) => {
      const res = await apiClient.delete(`/admin/categories/${id}`)
      return res.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] })
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] })
    },
  })

  return (
    <CategoryContext.Provider
      value={{
        adminCategories,
        adminCategoriesError,
        categories,
        getCategories,
        getCategoryById,
        getCategoryBySlug,
        addCategory,
        updateCategory,
        deleteCategory,
        isAdminCategoriesError,
        isAdminCategoriesLoading,
        isCategoriesError,
        isCategoriesLoading,
        refetchAdminCategories,
      }}
    >
      {children}
    </CategoryContext.Provider>
  )
}

// Hook untuk mengakses CategoryContext
// eslint-disable-next-line react-refresh/only-export-components
export const useCategories = () => useContext(CategoryContext)
