import Icon from '../../admin/AdminIcon'
import formatPrice from '../../admin/formatPrice'

export default function HeroBanner({
  featuredProduct,
  onExploreCatalog,
  onShopNow,
}) {
  return (
    <section aria-labelledby="store-brand-title">
      {/* Main E-Commerce Promo Banner */}
      <div className="relative grid min-h-[180px] grid-cols-1 items-center gap-4 overflow-hidden rounded-2xl border border-[#ece3f6] bg-gradient-to-br from-[#faf8fd] via-[#f4effa] to-[#ebe2f6] p-4 shadow-[0_8px_24px_rgba(99,62,158,0.06)] sm:grid-cols-[1.25fr_0.95fr] sm:rounded-3xl sm:p-6 lg:p-7">
        <div className="relative z-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-bold tracking-wider text-[#633e9e] uppercase shadow-2xs">
            <Icon name="sparkles" size={13} />
            <span>Koleksi Parfum Pilihan</span>
          </span>

          <h1
            className="mt-2 text-2xl font-extrabold leading-tight tracking-tight text-[#181322] sm:text-3xl lg:text-[34px]"
            id="store-brand-title"
          >
            Temukan Aroma Khas Untuk Setiap Suasana
          </h1>

          <p className="mt-2 max-w-md text-xs leading-relaxed text-[#5c5568] sm:text-sm">
            Koleksi Eau de Parfum & Eau de Toilette terkurasi dengan ketahanan aroma optimal, siap kirim aman ke seluruh Indonesia.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <button
              className="inline-flex h-10 items-center gap-2 rounded-full bg-[#181322] px-5 text-xs font-bold tracking-wider text-white uppercase shadow-sm transition-colors hover:bg-[#2a213b] sm:h-11 sm:px-6"
              disabled={!featuredProduct}
              onClick={() => onShopNow(featuredProduct)}
              type="button"
            >
              <span>Belanja Sekarang</span>
              <Icon name="arrowRight" size={14} strokeWidth={2.2} />
            </button>

            {onExploreCatalog && (
              <button
                className="inline-flex h-10 items-center gap-2 rounded-full border border-[#dfd2ef] bg-white px-5 text-xs font-bold tracking-wider text-[#181322] uppercase transition-colors hover:bg-[#f7f3fc] sm:h-11"
                onClick={onExploreCatalog}
                type="button"
              >
                <span>Jelajahi Katalog</span>
              </button>
            )}
          </div>
        </div>

        {/* Tampilkan produk terbaru dari urutan API Laravel. */}
        {featuredProduct && (
          <button
            aria-label={`Lihat produk terbaru ${featuredProduct.name}`}
            className="group flex w-full items-center gap-3 rounded-2xl border border-white/80 bg-white/85 p-3 text-left shadow-sm backdrop-blur-xs transition-all hover:-translate-y-0.5 hover:shadow-md sm:gap-4 sm:p-4"
            onClick={() => onShopNow(featuredProduct)}
            type="button"
          >
            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-white sm:h-36 sm:w-36">
              <img
                alt={featuredProduct.name}
                className="h-full w-full object-contain p-2"
                referrerPolicy="no-referrer"
                src={featuredProduct.image}
              />
              <span className="absolute left-1.5 top-1.5 rounded-full bg-[#181322]/80 px-2 py-0.5 text-[9px] font-bold tracking-wider text-white uppercase">
                Terbaru
              </span>
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-[10px] font-bold tracking-wider text-[#633e9e] uppercase">
                {featuredProduct.brand || 'Aromatic'}
              </p>
              <p className="mt-1 line-clamp-2 text-sm font-extrabold text-[#181322]">
                {featuredProduct.name}
              </p>
              {featuredProduct.price !== undefined && (
                <strong className="mt-2 block text-sm font-extrabold tabular-nums text-[#633e9e]">
                  {formatPrice(featuredProduct.price)}
                </strong>
              )}
            </div>
          </button>
        )}
      </div>
    </section>
  )
}
