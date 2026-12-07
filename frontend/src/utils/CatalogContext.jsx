import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useCategories } from './CategoryContext'
import { useProducts } from './ProductContext'
import { CatalogContext } from './ProductState'
import { enrichProduct } from './catalogData'

export function CatalogProvider({ children, pageSize = 24 }) {
  const categoryApi = useCategories()
  const productApi = useProducts()
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [gender, setGender] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [page, setPage] = useState(1)

  // Cache danhase kategori toko melalui React Query.
  const categoriesQuery = useQuery({ queryKey: ['categories'], queryFn: ({ signal }) => categoryApi.getCategories(signal) })
  // Muat produk katalog memakai parameter pencarian dan filter yang sedang dipilih.
  const productsQuery = useQuery({
    queryKey: ['products', search, categoryId, gender, reloadKey, page, pageSize],
    queryFn: ({ signal }) => productApi.getProductsPage({ search, category_id: categoryId, target_gender: gender === 'gift' ? '' : gender, page, per_page: pageSize }, signal),
  })
  // Ambil produk terbaru secara terpisah agar kartu hero tetap sama saat katalog difilter.
  const newestProductQuery = useQuery({
    queryKey: ['products', 'newest'],
    queryFn: ({ signal }) => productApi.getProducts({ per_page: 1 }, signal),
  })

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setSearch(searchInput.trim())
      setPage(1)
    }, 250)

    return () => window.clearTimeout(timeoutId)
  }, [searchInput])

  // Enrich data ketika query diperbarui tanpa state salinan tambahan.
  const categories = categoriesQuery.data || []
  const products = productsQuery.data?.data ? productsQuery.data.data.map(enrichProduct) : []
  const isLoading = productsQuery.isLoading
  const isCategoriesLoading = categoriesQuery.isLoading
  const error = productsQuery.error?.message || ''

  const value = {
    categories,
    categoryId,
    clearFilters() {
      setSearchInput('')
      setSearch('')
      setCategoryId('')
      setGender('')
      setPage(1)
    },
    gender,
    error,
    featuredProduct: newestProductQuery.data?.[0] ? enrichProduct(newestProductQuery.data[0]) : null,
    isCategoriesLoading,
    isLoading,
    products,
    page,
    pagination: productsQuery.data?.meta || null,
    setPage(nextPage) {
      setPage(Math.max(1, Math.min(nextPage, productsQuery.data?.meta?.last_page || 1)))
    },
    reload() {
      setReloadKey((key) => key + 1)
    },
    searchInput,
    setCategoryId(value) { setCategoryId(value); setPage(1) },
    setGender(value) { setGender(value); setPage(1) },
    setSearchInput(value) { setSearchInput(value) },
  }

  return (
    <CatalogContext.Provider value={value}>
      {children}
    </CatalogContext.Provider>
  )
}
