import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useCategories } from '../utils/CategoryContext'
import { useProducts } from '../utils/ProductContext'
import { CatalogContext } from '../utils/ProductState'
import { enrichProduct } from '../utils/catalogData'

export function CatalogProvider({ children }) {
  const categoryApi = useCategories()
  const productApi = useProducts()
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [gender, setGender] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  // Cache danhase kategori toko melalui React Query.
  const categoriesQuery = useQuery({ queryKey: ['categories'], queryFn: ({ signal }) => categoryApi.getCategories(signal) })
  // Muat produk katalog memakai parameter pencarian dan filter yang sedang dipilih.
  const productsQuery = useQuery({
    queryKey: ['products', search, categoryId, gender, reloadKey],
    queryFn: ({ signal }) => productApi.getProducts({ search, category_id: categoryId, target_gender: gender === 'gift' ? '' : gender }, signal),
  })
  // Ambil produk terbaru secara terpisah agar kartu hero tetap sama saat katalog difilter.
  const newestProductQuery = useQuery({
    queryKey: ['products', 'newest'],
    queryFn: ({ signal }) => productApi.getProducts({ per_page: 1 }, signal),
  })

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setSearch(searchInput.trim())
    }, 250)

    return () => window.clearTimeout(timeoutId)
  }, [searchInput])

  // Enrich data ketika query diperbarui tanpa state salinan tambahan.
  const categories = categoriesQuery.data || []
  const products = productsQuery.data ? productsQuery.data.map(enrichProduct) : []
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
    },
    gender,
    error,
    featuredProduct: newestProductQuery.data?.[0] ? enrichProduct(newestProductQuery.data[0]) : null,
    isCategoriesLoading,
    isLoading,
    products,
    reload() {
      setReloadKey((key) => key + 1)
    },
    searchInput,
    setCategoryId,
    setGender,
    setSearchInput,
  }

  return (
    <CatalogContext.Provider value={value}>
      {children}
    </CatalogContext.Provider>
  )
}
