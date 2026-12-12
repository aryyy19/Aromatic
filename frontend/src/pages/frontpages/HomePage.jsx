import { useOutletContext } from "react-router-dom";
import { CatalogProvider } from "../../utils/CatalogContext";
import { useContext } from "react";
import { CatalogContext } from "../../utils/ProductState";
import HeroBanner from "../../components/user/catalog/HeroBanner";
import ProductCard from "../../components/user/catalog/ProductCard";
import Icon from "../../components/shared/Icon";
import {
  ProductSkeletonGrid,
  EmptyCatalogState,
} from "../../components/user/catalog/CatalogFeedback";
import useDocumentSeo from "../../utils/useDocumentSeo";

// Halaman beranda menampilkan hero dan maksimal delapan produk.
// Muat data katalog hanya selama halaman ini dibuka.
export default function HomePage() {
  const actions = useOutletContext();
  return (
    <CatalogProvider>
      <Content {...actions} />
    </CatalogProvider>
  );
}

function Content({ onAddToCart, onBuyNow, onOpenExplore, onProductOpen }) {
  const catalog = useContext(CatalogContext);
  const { error, isLoading, products } = catalog;

  const featuredProduct = catalog.featuredProduct;

  useDocumentSeo({
    title: "Aromatic Toko Parfum",
    description: "Temukan koleksi parfum terbaru Aromatic.",
  });

  // Tampilkan satu daftar produk sesuai urutan terbaru dari API.
  return (
    <div className="space-y-8 sm:space-y-10">
      <HeroBanner
        featuredProduct={featuredProduct}
        onExploreCatalog={onOpenExplore}
        onShopNow={(prod) => {
          if (prod) onProductOpen(prod);
        }}
      />

      <section id="products" aria-labelledby="home-products-title">
        <div className="mb-4 flex items-center justify-between gap-3 sm:mb-5">
          <h2
            id="home-products-title"
            className="text-lg font-bold text-[#181322] sm:text-xl"
          >
            Pilihan Parfum
          </h2>
          <a
            href="/catalog"
            onClick={(event) => {
              if (
                event.button !== 0 ||
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey
              )
                return;
              event.preventDefault();
              onOpenExplore();
            }}
            className="inline-flex shrink-0 items-center gap-1 rounded py-2 text-xs font-semibold text-[#633e9e] hover:underline focus-visible:outline-2 focus-visible:outline-[#633e9e] sm:gap-2 sm:text-sm"
          >
            Lihat semua produk
            <Icon name="arrowRight" size={16} />
          </a>
        </div>
        <div>
          {isLoading ? (
            <ProductSkeletonGrid />
          ) : products.length === 0 ? (
            <EmptyCatalogState
              actionLabel={error ? "Coba lagi" : undefined}
              message={
                error ||
                "Koleksi parfum akan segera tersedia. Silakan kunjungi kembali nanti."
              }
              onReset={error ? catalog.reload : undefined}
              title={error ? "Produk tidak dapat dimuat" : "Belum ada parfum"}
            />
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
              {products.slice(0, 8).map((product) => (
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
      </section>
    </div>
  );
}
