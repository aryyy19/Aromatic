import Icon from './Icon'

export default function HeroBanner({ featuredProduct, onShopNow }) {
  return (
    <section aria-labelledby="store-brand-title" className="space-y-4 sm:space-y-6">
      {/* Brand Title Block matching the mockup */}
      <div className="pt-1 sm:pt-2">
        <h1
          className="text-[30px] font-extrabold leading-[1.03] tracking-tight sm:text-4xl lg:text-[42px]"
          id="store-brand-title"
        >
          <span className="block text-[#181322]">PERFUME</span>
          <span className="block text-[#633e9e]">STORE</span>
        </h1>
        <p className="mt-1.5 text-xs font-medium text-[#7c7488] sm:text-sm">
          Temukan aroma khas Anda
        </p>
      </div>

      {/* KOLEKSI TERBARU Promotional Card */}
      <div className="relative grid min-h-[190px] grid-cols-[1.2fr_0.95fr] items-center overflow-hidden rounded-[22px] bg-gradient-to-br from-[#faf8fd] via-[#f2ebf9] to-[#e9ddf5] shadow-[0_8px_24px_rgba(99,62,158,0.08)] sm:min-h-[250px] sm:grid-cols-[1.2fr_1fr] sm:rounded-3xl lg:min-h-[300px]">
        <div className="relative z-10 p-5 sm:p-8 lg:p-11">
          <p className="text-[11px] font-bold tracking-[0.12em] text-[#5e566b] uppercase sm:text-xs">
            KOLEKSI TERBARU
          </p>
          <h2 className="mt-2 max-w-[260px] text-[19px] font-bold leading-snug text-[#181322] sm:max-w-md sm:text-3xl lg:text-4xl">
            Aroma Elegan
            <span className="block">Untuk Setiap Suasana</span>
          </h2>
          <button
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#181322] px-4 py-2 text-[11px] font-bold tracking-wider text-white uppercase shadow-sm transition-transform hover:bg-[#2a213b] active:scale-[0.98] sm:mt-6 sm:px-6 sm:py-3 sm:text-xs"
            onClick={() => onShopNow(featuredProduct)}
            type="button"
          >
            <span>BELANJA SEKARANG</span>
            <Icon name="arrowRight" size={14} strokeWidth={2.2} />
          </button>
        </div>

        <div className="relative flex h-full items-center justify-end overflow-hidden pr-2 sm:pr-6 lg:pr-10">
          <div className="relative aspect-square h-[175px] w-[175px] overflow-hidden rounded-2xl sm:h-[235px] sm:w-[235px] lg:h-[280px] lg:w-[280px]">
            <img
              alt={featuredProduct?.name || 'Velvet Noir Eau de Parfum'}
              className="h-full w-full object-cover object-center mix-blend-multiply sm:rounded-2xl"
              src={featuredProduct?.image || '/images/velvet-noir.jpg'}
            />
          </div>
        </div>
      </div>
    </section>
  )
}
