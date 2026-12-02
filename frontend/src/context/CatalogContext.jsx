import { useEffect, useState } from 'react'
import { getCategories, getProducts } from '../api/catalogApi'
import { CatalogContext } from './catalogState'
import { DEFAULT_CATEGORIES, enrichProduct } from './catalogData'

export function CatalogProvider({ children }) {
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES)
  const [products, setProducts] = useState([])
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [gender, setGender] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isCategoriesLoading, setIsCategoriesLoading] = useState(false)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setSearch(searchInput.trim())
    }, 250)

    return () => window.clearTimeout(timeoutId)
  }, [searchInput])

  useEffect(() => {
    const controller = new AbortController()

    Promise.resolve().then(async () => {
      if (controller.signal.aborted) return
      setIsCategoriesLoading(true)

      try {
        const apiCategories = await getCategories(controller.signal)
        if (!controller.signal.aborted && apiCategories.length > 0) {
          setCategories(apiCategories)
        }
      } catch {
        // Keep curated DEFAULT_CATEGORIES when backend is offline
      } finally {
        if (!controller.signal.aborted) {
          setIsCategoriesLoading(false)
        }
      }
    })

    return () => controller.abort()
  }, [reloadKey])

  useEffect(() => {
    const controller = new AbortController()
    const filters = {
      search,
      category_id: categoryId,
      target_gender: gender === 'gift' ? '' : gender,
    }

    Promise.resolve().then(async () => {
      if (controller.signal.aborted) return
      setIsLoading(true)

      try {
        const apiProducts = await getProducts(filters, controller.signal)
        if (!controller.signal.aborted) {
          setProducts(apiProducts.map(enrichProduct))
          setError('')
        }
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setError(requestError.message)
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    })

    return () => controller.abort()
  }, [categoryId, gender, reloadKey, search])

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
