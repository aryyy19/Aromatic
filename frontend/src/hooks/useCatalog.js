import { useEffect, useState } from 'react'
import { getCategories, getProducts } from '../services/catalogApi'

export default function useCatalog() {
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [gender, setGender] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isCategoriesLoading, setIsCategoriesLoading] = useState(true)
  const [error, setError] = useState('')
  const [categoryError, setCategoryError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setSearch(searchInput.trim())
    }, 300)

    return () => window.clearTimeout(timeoutId)
  }, [searchInput])

  useEffect(() => {
    const controller = new AbortController()

    Promise.resolve().then(async () => {
      if (controller.signal.aborted) return

      setIsCategoriesLoading(true)
      setCategoryError('')

      try {
        setCategories(await getCategories(controller.signal))
      } catch (requestError) {
        if (requestError.name !== 'AbortError') {
          setCategoryError(requestError.message)
        }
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
      target_gender: gender,
    }

    Promise.resolve().then(async () => {
      if (controller.signal.aborted) return

      setIsLoading(true)
      setError('')

      try {
        setProducts(await getProducts(filters, controller.signal))
      } catch (requestError) {
        if (requestError.name !== 'AbortError') {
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

  return {
    categories,
    categoryError,
    categoryId,
    clearFilters() {
      setSearchInput('')
      setSearch('')
      setCategoryId('')
      setGender('')
    },
    error,
    gender,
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
}
