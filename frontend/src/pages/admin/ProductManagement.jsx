import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import formatPrice from '../../components/shared/formatPrice'
import { getApiErrorMessage } from '../../utils/apiClient'
import { useCategories } from '../../utils/CategoryContext'
import { useProducts } from '../../utils/ProductContext'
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

export default function ProductManagement() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { adminCategories: categories } = useCategories()
  const { deleteProduct, getAdminProducts } = useProducts()

  const shouldAutoOpenAdd = searchParams.get('add') === '1'
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [productToEdit, setProductToEdit] = useState(null)
  const [isFormOpen, setIsFormOpen] = useState(shouldAutoOpenAdd)
  const [busyProductId, setBusyProductId] = useState(null)

  const {
    data: productsPayload,
    error: queryError,
    isError,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['admin-products', { categoryId, page, search, statusFilter }],
    queryFn: () =>
      getAdminProducts({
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
      }),
  })

  const products = Array.isArray(productsPayload?.data) ? productsPayload.data : []
  const meta = productsPayload?.meta || null
  const error = isError
    ? getApiErrorMessage(queryError, 'Gagal memuat daftar produk.')
    : ''

  function handleSearch(event) {
    event.preventDefault()
    setPage(1)
    setSearch(searchInput.trim())
  }

  function closeFormModal() {
    setIsFormOpen(false)
    setProductToEdit(null)
    if (shouldAutoOpenAdd) {
      setSearchParams({}, { replace: true })
    }
  }

  async function handleDelete(product) {
    if (!window.confirm(`Hapus produk "${product.name}"?`)) return

    setBusyProductId(product.id)

    try {
      await deleteProduct.mutateAsync(product.id)
      toast.success('Produk berhasil dihapus.')
    } catch (deleteError) {
      toast.error(getApiErrorMessage(deleteError, 'Terjadi kesalahan saat menghapus produk.'))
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
          <AlertMessage onRetry={() => refetch()}>
            {error}
          </AlertMessage>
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
              onChange={(nextPage) => setPage(nextPage)}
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

      {(isFormOpen || shouldAutoOpenAdd) && (
        <ProductForm
          onClose={closeFormModal}
          product={productToEdit}
        />
      )}
    </>
  )
}
