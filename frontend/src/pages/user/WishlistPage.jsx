import ProductCard from '../../components/user/catalog/ProductCard'
import { EmptyCatalogState } from '../../components/user/catalog/CatalogFeedback'
import useDocumentSeo from '../../utils/useDocumentSeo'

// Tampilkan produk favorit yang tersimpan pada akun atau browser.
export default function WishlistPage({ catalog, wishlistIds, onOpenExplore, onAddToCart, onBuyNow, onProductOpen }) {
  useDocumentSeo({ title: 'Favorit | Aromatic' })
  const { products } = catalog
  const wishlistedProducts = products.filter((item) =>
    wishlistIds.includes(item.id),
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-[#f2ecf9] pb-4">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-[#181322] uppercase sm:text-2xl">
            FAVORIT
          </h1>
          <p className="mt-0.5 text-xs text-[#6e677a]">
            Koleksi aroma favorit pilihan Anda ({wishlistedProducts.length})
          </p>
        </div>
      </div>

      {wishlistedProducts.length === 0 ? (
        <EmptyCatalogState
          message="Buka detail parfum, lalu pilih Favorit untuk menyimpannya di sini."
          onReset={onOpenExplore}
          title="Belum ada favorit"
        />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
          {wishlistedProducts.map((product) => (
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
    </div>
  )
}
