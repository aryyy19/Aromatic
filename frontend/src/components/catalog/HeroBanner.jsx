import Icon from '../common/Icon'
import formatPrice from '../common/formatPrice'

export default function HeroBanner({
  featuredProduct,
  onExploreCatalog,
  onShopNow,
}) {
  return (
    <section aria-labelledby="store-brand-title" className="space-y-4 sm:space-y-5">
      {/* Main E-Commerce Promo Banner */}
      <div className="relative grid min-h-[210px] grid-cols-1 items-center gap-4 overflow-hidden rounded-2xl border border-[#ece3f6] bg-gradient-to-br from-[#faf8fd] via-[#f4effa] to-[#ebe2f6] p-5 shadow-[0_8px_24px_rgba(99,62,158,0.06)] sm:grid-cols-[1.25fr_0.95fr] sm:rounded-3xl sm:p-8 lg:p-10">
        <div className="relative z-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-bold tracking-wider text-[#633e9e] uppercase shadow-2xs">
            <Icon name="sparkles" size={13} />
            <span>Koleksi Parfum Pilihan</span>
          </span>

          <h1
            className="mt-3 text-2xl font-extrabold leading-tight tracking-tight text-[#181322] sm:text-3xl lg:text-[40px]"
            id="store-brand-title"
          >
            Temukan Aroma Khas Untuk Setiap Suasana
          </h1>

          <p className="mt-2 max-w-md text-xs leading-relaxed text-[#5c5568] sm:text-sm">
            Koleksi Eau de Parfum & Eau de Toilette terkurasi dengan ketahanan aroma optimal, siap kirim aman ke seluruh Indonesia.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <button
              className="inline-flex h-10 items-center gap-2 rounded-full bg-[#181322] px-5 text-xs font-bold tracking-wider text-white uppercase shadow-sm transition-colors hover:bg-[#2a213b] sm:h-11 sm:px-6"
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

        {/* Featured Product Spotlight Card */}
        <button
          aria-label={`Lihat produk unggulan ${featuredProduct?.name || 'Parfum Pilihan'}`}
          className="group relative flex items-center gap-4 rounded-2xl border border-white/80 bg-white/85 p-3 text-left shadow-sm backdrop-blur-xs transition-all hover:-translate-y-0.5 hover:shadow-md sm:flex-col sm:items-stretch sm:p-4"
          onClick={() => onShopNow(featuredProduct)}
          type="button"
        >
          <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-[#f5f0fa] sm:aspect-[4/3] sm:h-auto sm:w-full">
            <img
              alt={featuredProduct?.name || 'Velvet Noir Eau de Parfum'}
              className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
              referrerPolicy="no-referrer"
              src={featuredProduct?.image || '/images/velvet-noir.jpg'}
            />
            <span className="absolute left-2 top-2 hidden rounded-full bg-[#181322]/80 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-white uppercase sm:inline-block">
              Unggulan
            </span>
          </div>

          <div className="min-w-0 flex-1 sm:flex sm:items-center sm:justify-between sm:gap-2">
            <div className="min-w-0">
              <p className="truncate text-[10px] font-bold tracking-wider text-[#633e9e] uppercase">
                {featuredProduct?.brand || 'Aromatic Atelier'}
              </p>
              <p className="truncate text-sm font-extrabold text-[#181322]">
                {featuredProduct?.name || 'Velvet Noir'}
              </p>
            </div>
            {featuredProduct?.price !== undefined && (
              <strong className="mt-1 block shrink-0 text-sm font-extrabold tabular-nums text-[#633e9e] sm:mt-0">
                {formatPrice(featuredProduct.price)}
              </strong>
            )}
          </div>
        </button>
      </div>

      {/* E-Commerce Service Highlights */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
        {[
          { icon: 'shield', title: '100% Original', sub: 'Produk terkurasi resmi' },
          { icon: 'package', title: 'Packing Aman', sub: 'Bubble wrap berlapis' },
          { icon: 'sparkles', title: 'Kirim Cepat', sub: 'Proses hari kerja sama' },
          { icon: 'qrCode', title: 'Bayar Mudah', sub: 'QRIS, Transfer & COD' },
        ].map((perk) => (
          <div
            className="flex items-center gap-2.5 rounded-xl border border-[#efeaf5] bg-[#fcfbfe] px-3 py-2.5"
            key={perk.title}
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f3edf9] text-[#633e9e]">
              <Icon name={perk.icon} size={16} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-[#181322]">{perk.title}</p>
              <p className="truncate text-[11px] text-[#6e677a]">{perk.sub}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
