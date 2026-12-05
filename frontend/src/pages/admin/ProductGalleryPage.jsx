import { useEffect, useMemo, useState } from 'react'
import Icon from '../../components/common/Icon'
import formatPrice from '../../components/common/formatPrice'
import {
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

export default function ProductGalleryPage({ token }) {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [meta, setMeta] = useState(null)
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [galleryFilter, setGalleryFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [editingProduct, setEditingProduct] = useState(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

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
      { categoryId, page, search, perPage: 12 },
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
  }, [categoryId, page, reloadKey, search, token])

  const filteredProducts = useMemo(() => {
    if (galleryFilter === 'missing') {
      return products.filter(
        (item) => !item.image && (!item.gallery || item.gallery.length === 0),
      )
    }
    if (galleryFilter === 'with_gallery') {
      return products.filter(
        (item) => Array.isArray(item.gallery) && item.gallery.length > 0,
      )
    }
    return products
  }, [galleryFilter, products])

  async function handleSave(fields, image, galleryOptions) {
    setIsSaving(true)
    setError('')

    try {
      await saveAdminProduct(
        token,
        fields,
        image,
        editingProduct?.id,
        galleryOptions,
      )
      setIsFormOpen(false)
      setEditingProduct(null)
      setNotice(
        editingProduct
          ? 'Foto dan galeri produk berhasil diperbarui.'
          : 'Produk beserta galeri berhasil ditambahkan.',
      )
      setIsLoading(true)
      setReloadKey((key) => key + 1)
    } catch (saveError) {
      setError(saveError.message)
      throw saveError
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <>
      <PageHeading
        action={
          <button
            className={primaryButtonClass}
            onClick={() => {
              setEditingProduct(null)
              setIsFormOpen(true)
            }}
            type="button"
          >
            <Icon name="plus" size={16} />
            <span>Tambah produk</span>
          </button>
        }
        description="Kelola foto sampul utama dan galeri multi-foto setiap produk parfum."
        title="Galeri Produk"
      />

      {error && (
        <div className="mb-4">
          <AlertMessage
            onRetry={() => {
              setIsLoading(true)
              setError('')
              setReloadKey((k) => k + 1)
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

      <section className="mb-5 rounded-2xl border border-[#eae2f3] bg-white p-4">
        <form
          className="grid gap-3 sm:grid-cols-[minmax(200px,1fr)_200px_200px_auto]"
          onSubmit={(event) => {
            event.preventDefault()
            setIsLoading(true)
            setPage(1)
            setSearch(searchInput.trim())
          }}
        >
          <input
            aria-label="Cari produk di galeri"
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
            aria-label="Filter status foto"
            className={inputClass}
            onChange={(event) => setGalleryFilter(event.target.value)}
            value={galleryFilter}
          >
            <option value="all">Semua status foto</option>
            <option value="with_gallery">Memiliki galeri multi-foto</option>
            <option value="missing">Belum ada foto</option>
          </select>
          <button className={secondaryButtonClass} type="submit">
            Cari
          </button>
        </form>
      </section>

      {isLoading ? (
        <LoadingState label="Memuat galeri produk…" />
      ) : filteredProducts.length ? (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => {
              const extraPhotos = Array.isArray(product.gallery)
                ? product.gallery
                : []
              const totalPhotos =
                (product.image ? 1 : 0) + extraPhotos.length

              return (
                <article
                  className="flex flex-col overflow-hidden rounded-2xl border border-[#eae2f3] bg-white shadow-[0_4px_14px_rgba(24,19,34,0.03)]"
                  key={product.id}
                >
                  <div className="relative aspect-[4/3] bg-[#f4effa]">
                    {product.image ? (
                      <img
                        alt={product.name}
                        className="h-full w-full object-cover"
                        src={product.image}
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center gap-2 text-xs text-[#7c7488]">
                        <Icon name="image" size={26} />
                        <span>Belum ada foto utama</span>
                      </div>
                    )}
                    <span className="absolute right-3 top-3 rounded-full bg-[#181322]/80 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-xs">
                      {totalPhotos} foto
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h2 className="truncate text-sm font-bold text-[#181322]">
                          {product.name}
                        </h2>
                        <p className="mt-0.5 truncate text-xs text-[#6e677a]">
                          {product.brand} · {product.category?.name || '—'}
                        </p>
                      </div>
                      <strong className="shrink-0 text-xs font-extrabold text-[#633e9e]">
                        {formatPrice(product.price)}
                      </strong>
                    </div>

                    {/* Gallery Thumbnails Strip */}
                    <div className="mt-3 flex items-center gap-2">
                      {extraPhotos.length > 0 ? (
                        extraPhotos.slice(0, 4).map((url, idx) => (
                          <img
                            alt=""
                            className="h-10 w-10 rounded-lg border border-[#eae2f3] object-cover"
                            key={`${url}-${idx}`}
                            src={url}
                          />
                        ))
                      ) : (
                        <span className="text-[11px] text-[#8c839b]">
                          Belum ada foto tambahan di galeri
                        </span>
                      )}
                      {extraPhotos.length > 4 && (
                        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#f4effa] text-xs font-bold text-[#633e9e]">
                          +{extraPhotos.length - 4}
                        </span>
                      )}
                    </div>

                    <button
                      className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-[#dfd2ef] bg-[#faf7fd] text-xs font-bold text-[#633e9e] transition-colors hover:bg-[#f0e6fa]"
                      onClick={() => {
                        setEditingProduct(product)
                        setIsFormOpen(true)
                      }}
                      type="button"
                    >
                      <Icon name="image" size={15} />
                      <span>Kelola Foto & Galeri</span>
                    </button>
                  </div>
                </article>
              )
            })}
          </div>

          <div className="mt-4">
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
        </>
      ) : (
        <EmptyState>
          Tidak ada produk yang cocok dengan filter galeri saat ini.
        </EmptyState>
      )}

      {isFormOpen && (
        <ProductForm
          categories={categories}
          isSaving={isSaving}
          onClose={() => {
            setIsFormOpen(false)
            setEditingProduct(null)
          }}
          onSave={handleSave}
          product={editingProduct}
        />
      )}
    </>
  )
}
