import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import apiClient, { getApiErrorMessage } from './apiClient'
import { enrichProduct } from './catalogData'

// Membuat Context produk
const ProductContext = createContext(null)

export function ProductProvider({ children }) {
  const queryClient = useQueryClient()

  // State filter dan pagination untuk katalog publik
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [gender, setGender] = useState('')
  const [priceMin, setPriceMin] = useState('')
  const [priceMax, setPriceMax] = useState('')
  const [page, setPage] = useState(1)
  const [perPage] = useState(24)

  // Debounce input pencarian agar tidak mengirim request setiap ketikan
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim())
      setPage(1)
    }, 250)

    return () => window.clearTimeout(timer)
  }, [searchInput])

  // Mengambil daftar produk publik dengan filter dan pagination
  const getProducts = useCallback(async (filters = {}) => {
    const res = await apiClient.get('/products', {
      params: {
        page: filters.page || 1,
        per_page: filters.per_page || 24,
        search: filters.search || undefined,
        category_id: filters.category_id || undefined,
        target_gender:
          filters.target_gender && filters.target_gender !== 'gift'
            ? filters.target_gender
            : undefined,
        price_min: filters.price_min || undefined,
        price_max: filters.price_max || undefined,
      },
    })

    return res.data
  }, [])

  // Query React Query untuk daftar produk publik
  const {
    data: catalogPayload,
    isLoading,
    isError,
    error: queryError,
    refetch,
  } = useQuery({
    queryKey: [
      'products',
      { categoryId, gender, page, perPage, priceMax, priceMin, search },
    ],
    queryFn: () =>
      getProducts({
        category_id: categoryId,
        page,
        per_page: perPage,
        price_max: priceMax,
        price_min: priceMin,
        search,
        target_gender: gender,
      }),
  })

  const products = Array.isArray(catalogPayload?.data)
    ? catalogPayload.data.map(enrichProduct)
    : []
  const error = isError ? getApiErrorMessage(queryError, 'Gagal memuat katalog produk.') : ''

  // Mengambil detail produk berdasarkan slug atau ID (user)
  const getProductBySlug = useCallback(async (identifier) => {
    const res = await apiClient.get(`/products/${encodeURIComponent(identifier)}`)
    return res.data?.data
  }, [])

  const getProductById = getProductBySlug

  // Mengambil daftar produk untuk panel admin dengan filter & pagination
  const getAdminProducts = useCallback(async (filters = {}) => {
    const res = await apiClient.get('/admin/products', {
      params: {
        search: filters.search || undefined,
        category_id: filters.categoryId || undefined,
        is_active: filters.isActive,
        low_stock: filters.lowStock ? '1' : undefined,
        page: filters.page || 1,
        per_page: filters.perPage || 12,
      },
    })

    return res.data
  }, [])

  // Menambahkan produk baru ke API admin menggunakan FormData
  const addProduct = async (formData) => {
    const res = await apiClient.post('/admin/products', formData)
    await queryClient.invalidateQueries({ queryKey: ['products'] })
    await queryClient.invalidateQueries({ queryKey: ['admin-products'] })
    await queryClient.invalidateQueries({ queryKey: ['admin-stats'] })
    return res
  }

  // Memperbarui produk melalui method spoofing _method=PUT
  const updateProduct = async (id, formData) => {
    const res = await apiClient.post(`/admin/products/${id}?_method=PUT`, formData)
    await queryClient.invalidateQueries({ queryKey: ['products'] })
    await queryClient.invalidateQueries({ queryKey: ['product'] })
    await queryClient.invalidateQueries({ queryKey: ['admin-products'] })
    await queryClient.invalidateQueries({ queryKey: ['admin-stats'] })
    return res
  }

  // Menghapus produk (admin)
  const deleteProduct = useMutation({
    mutationFn: async (id) => {
      const res = await apiClient.delete(`/admin/products/${id}`)
      return res.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] })
      queryClient.invalidateQueries({ queryKey: ['admin-products'] })
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] })
    },
  })

  // Mereset seluruh filter katalog publik
  const clearFilters = useCallback(() => {
    setSearchInput('')
    setSearch('')
    setCategoryId('')
    setGender('')
    setPriceMin('')
    setPriceMax('')
    setPage(1)
  }, [])

  return (
    <ProductContext.Provider
      value={{
        addProduct,
        categoryId,
        clearFilters,
        deleteProduct,
        error,
        gender,
        getAdminProducts,
        getProductById,
        getProductBySlug,
        getProducts,
        isError,
        isLoading,
        page,
        priceMax,
        priceMin,
        products,
        productsLinks: catalogPayload?.links || null,
        productsMeta: catalogPayload?.meta || null,
        reload: refetch,
        searchInput,
        setCategoryId: (value) => {
          setCategoryId(value)
          setPage(1)
        },
        setGender: (value) => {
          setGender(value)
          setPage(1)
        },
        setPage,
        setPriceMax: (value) => {
          setPriceMax(value)
          setPage(1)
        },
        setPriceMin: (value) => {
          setPriceMin(value)
          setPage(1)
        },
        setSearchInput,
        updateProduct,
      }}
    >
      {children}
    </ProductContext.Provider>
  )
}

// Hook untuk mengakses ProductContext
// eslint-disable-next-line react-refresh/only-export-components
export const useProducts = () => useContext(ProductContext)
