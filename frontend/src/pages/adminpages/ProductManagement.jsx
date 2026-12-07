import { useAuth } from '../../utils/AuthContext'
import { useLocation, useNavigate } from 'react-router-dom'
import { useCallback, useEffect, useRef, useState } from 'react'
import Icon from '../../components/shared/Icon'
import ProductImage from '../../components/shared/ProductImage'
import ConfirmDeleteDialog from '../../components/admin/ConfirmDeleteDialog'
import formatPrice from '../../utils/formatPrice'
import { useProducts } from '../../utils/ProductContext'
import { useCategories } from '../../utils/CategoryContext'
import {
  AlertMessage,
  EmptyState,
  inputClass,
  LoadingState,
  PageHeading,
  NumberedPagination,
  primaryButtonClass,
  secondaryButtonClass,
} from '../../components/admin/AdminShared'

export default function ProductManagement() {
  const { token } = useAuth()
  const navigate = useNavigate()
  const initialNotice = useLocation().state?.notice || ''
  const onAddProduct = () => navigate('/admin/products/new')
  const onEditProduct = product => navigate('/admin/products/' + product.id + '/edit', { state: { product } })
  const productApi = useProducts()
  const categoryApi = useCategories()
  const loadCategories = useCallback((signal) => categoryApi.loadAdminCategories(token, signal), [categoryApi, token])
  const loadAdminProducts = useCallback((filters, signal) => productApi.getAdminProducts(token, filters, signal), [productApi, token])
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [meta, setMeta] = useState(null)
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [isLoading, setIsLoading] = useState(true)
  const [busyProductId, setBusyProductId] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState(initialNotice)
  const [reloadKey, setReloadKey] = useState(0)
  const filterRef = useRef(null)

  useEffect(() => {
    const controller = new AbortController()
    loadCategories(controller.signal)
      .then((response) => { if (!controller.signal.aborted) setCategories(response.data) })
      .catch((requestError) => {
        if (!controller.signal.aborted && requestError.name !== 'CanceledError' && requestError.name !== 'AbortError') setError(requestError.message)
      })

    return () => controller.abort()
  }, [loadCategories, reloadKey])

  useEffect(() => {
    const controller = new AbortController()

    loadAdminProducts(
      {
        categoryId,
        isActive:
          statusFilter === 'active'
            ? '1'
            : statusFilter === 'hidden'
              ? '0'
              : undefined,
        lowStock: statusFilter === 'low_stock',
        page,
        search,
        perPage: 12,
      },
      controller.signal,
    )
      .then((response) => {
        if (controller.signal.aborted) return
        setProducts(response.data)
        setMeta(response.meta)
      })
      .catch((requestError) => {
        if (!controller.signal.aborted && requestError.name !== 'CanceledError' && requestError.name !== 'AbortError') setError(requestError.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })

    return () => controller.abort()
  }, [categoryId, page, reloadKey, search, statusFilter, loadAdminProducts])

  useEffect(() => {
    if (searchInput.trim() === search) return
    const timer = window.setTimeout(() => {
      setIsLoading(true)
      setError('')
      setPage(1)
      setSearch(searchInput.trim())
    }, 300)
    return () => window.clearTimeout(timer)
  }, [searchInput, search])

  // Fungsi handleDelete menangani satu langkah pada fitur terkait.
async function handleDelete(product) {

    setBusyProductId(product.id)
    setError('')
    setNotice('')

    try {
      await productApi.deleteProduct({ token, productId: product.id })
      setNotice('Produk berhasil dihapus.')
      setIsLoading(true)
      setReloadKey((key) => key + 1)
      return true
    } catch (deleteError) {
      setError(deleteError.message)
      return false
    } finally {
      setBusyProductId(null)
    }
  }

  return (
    <>
      <PageHeading
        action={
          <button
            className={primaryButtonClass}
            onClick={onAddProduct}
            type="button"
          >
            <Icon name="plus" size={16} />
            <span>Tambah produk</span>
          </button>
        }
        description="Tambah, ubah, dan atur ketersediaan produk di katalog."
        title="Kelola Produk"
      />

      {error && (
        <div className="mb-4">
          <AlertMessage
            onRetry={() => {
              setIsLoading(true)
              setError('')
              setReloadKey((key) => key + 1)
            }}
          >
            {error}
          </AlertMessage>
        </div>
      )}
      {notice && (
        <div className="mb-4">
          <AlertMessage tone="success">{notice}</AlertMessage>
        </div>
      )}

      <section ref={filterRef} className="mb-4 scroll-mt-24 rounded-xl border border-[#eae2f3] bg-white p-4">
        <div
          className="grid gap-3 sm:grid-cols-[minmax(200px,1fr)_200px_190px]"
        >
          <input
            aria-label="Cari produk"
            className={inputClass}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Cari nama atau brand"
            value={searchInput}
          />
          <select
            aria-label="Filter kategori"
            className={inputClass}
            onChange={(event) => {
              setIsLoading(true)
              setCategoryId(event.target.value)
              setPage(1)
            }}
            value={categoryId}
          >
            <option value="">Semua kategori</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter status produk"
            className={inputClass}
            onChange={(event) => {
              setIsLoading(true)
              setStatusFilter(event.target.value)
              setPage(1)
            }}
            value={statusFilter}
          >
            <option value="all">Semua status</option>
            <option value="active">Aktif</option>
            <option value="hidden">Disembunyikan</option>
            <option value="low_stock">Stok menipis (≤ 5)</option>
          </select>
        </div>
      </section>

      {isLoading ? (
        <LoadingState label="Memuat produk…" />
      ) : products.length ? (
        <section className="overflow-hidden rounded-xl border border-[#eae2f3] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="bg-[#faf7fd] text-xs text-[#6e677a]">
                <tr>
                  <th className="px-4 py-3 font-medium">Produk</th>
                  <th className="px-4 py-3 font-medium">Kategori</th>
                  <th className="px-4 py-3 text-right font-medium">Harga</th>
                  <th className="px-4 py-3 text-right font-medium">Stok</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 text-right font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr className="border-t border-[#eae2f3]" key={product.id}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-[#eae2f3] bg-[#f3edf9]">
                          <ProductImage product={product} />
                        </div>
                        <div>
                          <p className="m-0 font-medium text-[#181322]">
                            {product.name}
                          </p>
                          <p className="mb-0 mt-1 text-xs text-[#6e677a]">
                            {product.brand}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[#6e677a]">
                      {product.category?.name || '—'}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-[#181322]">
                      {formatPrice(product.price)}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-[#181322]">
                      {product.stock}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs ${
                          product.is_active
                            ? 'bg-[#edf4ec] text-[#426047]'
                            : 'bg-[#f4effa] text-[#6e677a]'
                        }`}
                      >
                        {product.is_active ? 'Aktif' : 'Disembunyikan'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-2">
                        <button
                          className={secondaryButtonClass}
                          onClick={() => onEditProduct(product)}
                          type="button"
                        >
                          Edit
                        </button>
                        <button
                          className="min-h-10 rounded-lg px-3 text-sm text-[#b42c47] transition-colors hover:bg-[#fdf2f4] disabled:opacity-50"
                          disabled={busyProductId === product.id}
                          onClick={() => { setError(''); setDeleteTarget(product) }}
                          type="button"
                        >
                          {busyProductId === product.id ? 'Menghapus…' : 'Hapus'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border-t border-[#eae2f3] px-4 py-1">
            <NumberedPagination
              currentPage={meta?.current_page || page}
              lastPage={meta?.last_page || 1}
              onChange={(nextPage) => {
                if (nextPage === page) return
                setIsLoading(true)
                setPage(nextPage)
                filterRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }}
            />
          </div>
        </section>
      ) : (
        <EmptyState>
          {search || categoryId
            ? 'Tidak ada produk yang cocok dengan pencarian atau kategori ini.'
            : 'Belum ada produk. Tambahkan produk untuk mulai mengisi katalog.'}
        </EmptyState>
      )}
      {deleteTarget && <ConfirmDeleteDialog label="produk" name={deleteTarget.name} error={error} onConfirm={() => handleDelete(deleteTarget)} onCancel={() => setDeleteTarget(null)} />}
    </>
  )
}
