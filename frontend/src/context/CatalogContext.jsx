import { useEffect, useMemo, useState } from 'react'
import { getCategories, getProducts } from '../api/catalogApi'
import { CatalogContext } from './catalogState'
import {
  DEFAULT_CATEGORIES,
  FALLBACK_PRODUCTS,
  enrichProduct,
} from './catalogData'

function filterFallbackProducts(items, { search, categoryId, gender }) {
  const q = search.trim().toLowerCase()

  return items.filter((item) => {
    if (gender && item.target_gender !== gender) return false
    if (categoryId && String(item.category_id) !== String(categoryId)) {
      return false
    }
    if (q) {
      const hay = `${item.name} ${item.brand} ${item.fragrance_type} ${item.description}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
}

export function CatalogProvider({ children }) {
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES)
  const [rawProducts, setRawProducts] = useState(FALLBACK_PRODUCTS)
  const [isUsingFallback, setIsUsingFallback] = useState(true)
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [gender, setGender] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isCategoriesLoading, setIsCategoriesLoading] = useState(false)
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
          if (apiProducts.length > 0 || search || categoryId || gender) {
            setRawProducts(apiProducts.map(enrichProduct))
            setIsUsingFallback(false)
          }
        }
      } catch {
        if (!controller.signal.aborted) {
          setIsUsingFallback(true)
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    })

    return () => controller.abort()
  }, [categoryId, gender, reloadKey, search])

  const products = useMemo(() => {
    if (!isUsingFallback) return rawProducts
    return filterFallbackProducts(FALLBACK_PRODUCTS, {
      search,
      categoryId,
      gender,
    })
  }, [categoryId, gender, isUsingFallback, rawProducts, search])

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
    isCategoriesLoading,
    isLoading,
    isUsingFallback,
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
