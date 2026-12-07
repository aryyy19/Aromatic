import { useOutletContext } from 'react-router-dom'
import { CatalogProvider } from '../../utils/CatalogContext'
import { useContext, useRef } from 'react'
import { CatalogContext } from '../../utils/ProductState'
import ProductCard from '../../components/user/catalog/ProductCard'
import Icon from '../../components/shared/Icon'
import SearchToolbar from '../../components/user/catalog/SearchToolbar'
import { ProductSkeletonGrid, EmptyCatalogState } from '../../components/user/catalog/CatalogFeedback'
import useDocumentSeo from '../../utils/useDocumentSeo'

// Halaman katalog memiliki filter sendiri melalui Provider khusus halaman.
// Muat data katalog hanya selama halaman ini dibuka.
export default function CatalogPage() {
  const actions = useOutletContext()
  return <CatalogProvider pageSize={12}><Content {...actions} /></CatalogProvider>
}

function Content({ onAddToCart, onBuyNow, onProductOpen }) {
  const catalog = useContext(CatalogContext)
  const { categories, categoryId, error, gender, isLoading, products, searchInput, setCategoryId, setGender, setSearchInput } = catalog
  const topRef = useRef(null)
  const { page, pagination } = catalog
  const lastPage = pagination?.last_page || 1
  const pageNumbers = [...new Set([1, page - 1, page, page + 1, lastPage])].filter((value) => value >= 1 && value <= lastPage).sort((a, b) => a - b)
  function changePage(value) {
    catalog.setPage(value)
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  useDocumentSeo({ title: 'Katalog Parfum | Aromatic', description: 'Cari parfum berdasarkan nama atau kategori.' })
  return (
    <div ref={topRef} className="scroll-mt-24 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-[#181322] uppercase sm:text-2xl">
            KATALOG PARFUM
          </h1>
          <p className="mt-0.5 text-xs text-[#6e677a] sm:text-sm">
            Cari parfum berdasarkan nama atau kategori
          </p>
        </div>

      </div>

      <SearchToolbar
        apiCategories={categories}
        categoryId={categoryId}
        gender={gender}
        onCategoryChange={setCategoryId}
        onGenderChange={setGender}
        onSearchChange={setSearchInput}
        searchValue={searchInput}
      />


      {isLoading ? (
        <ProductSkeletonGrid />
      ) : products.length === 0 ? (
        <EmptyCatalogState
          actionLabel={error ? 'Coba lagi' : undefined}
          message={
            error ||
            'Tidak ada parfum yang sesuai dengan pencarian atau filter kategori Anda.'
          }
          onReset={error ? catalog.reload : undefined}
          title={error ? 'Katalog tidak dapat dimuat' : 'Aroma tidak ditemukan'}
        />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              onAddToCart={onAddToCart}
              onBuyNow={onBuyNow}
              onOpen={onProductOpen}
              product={product}
            />
          ))}
        </div>
      )}
      {!isLoading && !error && products.length > 0 && (
        <nav aria-label="Halaman katalog" className="flex flex-wrap items-center justify-center gap-2 border-t border-[#e9e4ee] pt-5">
          <button type="button" aria-label="Halaman sebelumnya" disabled={page <= 1} onClick={() => changePage(page - 1)} className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#e9e4ee] text-[#633e9e] hover:bg-[#faf7fd] disabled:cursor-not-allowed disabled:opacity-40"><Icon name="chevronLeft" size={18} /></button>
          {pageNumbers.map((number, index) => (
            <span key={number} className="inline-flex items-center gap-2">
              {index > 0 && number - pageNumbers[index - 1] > 1 && <span aria-hidden="true" className="text-[#7c7488]">…</span>}
              <button type="button" aria-label={'Halaman ' + number} aria-current={page === number ? 'page' : undefined} onClick={() => changePage(number)} className={`h-10 min-w-10 rounded-lg border px-2 text-sm ${page === number ? 'border-[#633e9e] bg-[#633e9e] font-semibold text-white' : 'border-[#e9e4ee] text-[#633e9e] hover:bg-[#faf7fd]'}`}>{number}</button>
            </span>
          ))}
          <button type="button" aria-label="Halaman berikutnya" disabled={page >= lastPage} onClick={() => changePage(page + 1)} className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#e9e4ee] text-[#633e9e] hover:bg-[#faf7fd] disabled:cursor-not-allowed disabled:opacity-40"><Icon name="chevronRight" size={18} /></button>
        </nav>
      )}
    </div>
  )
}
