import { useEffect, useState } from 'react'
import formatPrice from '../../components/common/formatPrice'
import {
  deleteAdminProduct,
  getAdminCategories,
  getAdminProducts,
  saveAdminProduct,
} from '../../api/adminApi'
import {
  AlertMessage,
  EmptyState,
  inputClass,
  LoadingState,
  PageHeading,
  Pagination,
  primaryButtonClass,
  secondaryButtonClass,
} from '../../components/admin/AdminShared'
import ProductForm from './ProductForm'

export default function ProductManagement({ addProductSignal = 0, token }) {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [meta, setMeta] = useState(null)
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [productToEdit, setProductToEdit] = useState(null)
  const [isFormOpen, setIsFormOpen] = useState(addProductSignal > 0)
  const [lastSignal, setLastSignal] = useState(addProductSignal)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [busyProductId, setBusyProductId] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  if (addProductSignal !== lastSignal) {
    setLastSignal(addProductSignal)
    if (addProductSignal > 0) {
      setProductToEdit(null)
      setIsFormOpen(true)
    }
  }

  useEffect(() => {
    const controller = new AbortController()
    getAdminCategories(token, controller.signal)
      .then((response) => setCategories(response.data))
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') setError(requestError.message)
      })

    return () => controller.abort()
  }, [token])

  useEffect(() => {
    const controller = new AbortController()

    getAdminProducts(
      token,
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
        setProducts(response.data)
        setMeta(response.meta)
      })
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') setError(requestError.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })

    return () => controller.abort()
  }, [categoryId, page, reloadKey, search, statusFilter, token])

  function handleSearch(event) {
    event.preventDefault()
    setIsLoading(true)
    setPage(1)
    setSearch(searchInput.trim())
  }

  async function handleSave(fields, image, galleryOptions) {
    setIsSaving(true)
    setError('')

    try {
      await saveAdminProduct(
        token,
        fields,
        image,
        productToEdit?.id,
        galleryOptions,
      )
      setIsFormOpen(false)
      setProductToEdit(null)
      setNotice(productToEdit ? 'Produk berhasil diperbarui.' : 'Produk berhasil ditambahkan.')
      setIsLoading(true)
      setReloadKey((key) => key + 1)
    } catch (saveError) {
      setError(saveError.message)
      throw saveError
    } finally {
      setIsSaving(false)
    }
  }

  async function handleDelete(product) {
    if (!window.confirm(`Hapus produk "${product.name}"?`)) return

    setBusyProductId(product.id)
    setError('')
    setNotice('')

    try {
      await deleteAdminProduct(token, product.id)
      setNotice('Produk berhasil dihapus.')
      setIsLoading(true)
      setReloadKey((key) => key + 1)
    } catch (deleteError) {
      setError(deleteError.message)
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
            onClick={() => {
              setProductToEdit(null)
              setIsFormOpen(true)
            }}
            type="button"
          >
            Tambah produk
          </button>
        }
        description="Tambah, ubah, dan atur ketersediaan produk di katalog."
        title="Produk"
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

      <section className="mb-4 rounded-xl border border-[#eae2f3] bg-white p-4">
        <form
          className="grid gap-3 sm:grid-cols-[minmax(200px,1fr)_200px_190px_auto]"
          onSubmit={handleSearch}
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
          <button className={secondaryButtonClass} type="submit">
            Cari
          </button>
        </form>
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
                        {product.image ? (
                          <img
                            alt=""
                            className="h-11 w-11 rounded-lg object-cover"
                            src={product.image}
                          />
                        ) : (
                          <div className="h-11 w-11 rounded-lg bg-[#f3edf9]" />
                        )}
                        <div>
                          <p className="m-0 font-medium text-[#181322]">
                            {product.name}
                          </p>
                          <p className="mb-0 mt-1 text-xs text-[#6e677a]">
                            {product.brand}
                            {Array.isArray(product.gallery) &&
                            product.gallery.length > 0
                              ? ` · +${product.gallery.length} galeri`
                              : ''}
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
                          onClick={() => {
                            setProductToEdit(product)
                            setIsFormOpen(true)
                          }}
                          type="button"
                        >
                          Ubah
                        </button>
                        <button
                          className="min-h-10 rounded-lg px-3 text-sm text-[#b42c47] transition-colors hover:bg-[#fdf2f4] disabled:opacity-50"
                          disabled={busyProductId === product.id}
                          onClick={() => handleDelete(product)}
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
            <Pagination
              currentPage={meta?.current_page || page}
              lastPage={meta?.last_page || 1}
              onChange={(nextPage) => {
                setIsLoading(true)
                setPage(nextPage)
              }}
              total={meta?.total ?? products.length}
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

      {isFormOpen && (
        <ProductForm
          categories={categories}
          isSaving={isSaving}
          onClose={() => {
            setIsFormOpen(false)
            setProductToEdit(null)
          }}
          onSave={handleSave}
          product={productToEdit}
        />
      )}
    </>
  )
}
