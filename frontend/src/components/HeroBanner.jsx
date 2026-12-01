import Icon from './Icon'

export default function HeroBanner() {
  return (
    <section
      aria-labelledby="hero-title"
      className="grid min-h-[280px] grid-cols-[1.15fr_0.85fr] items-center gap-3 overflow-hidden rounded-3xl bg-[#f4e3d7] px-4 py-5 sm:min-h-[340px] sm:grid-cols-[1fr_0.9fr] sm:gap-8 sm:px-8 sm:py-8 lg:min-h-[380px] lg:px-12"
    >
      <div className="max-w-[560px]">
        <p className="mb-3 inline-flex rounded-full border border-[#d8b8a2] bg-[#fcf5ee] px-3 py-1 text-xs text-[#754a34]">
          Aroma pilihan Farfume
        </p>
        <h1
          className="max-w-[600px] font-serif text-xl font-normal leading-tight text-[#332820] sm:text-4xl lg:text-5xl"
          id="hero-title"
        >
          Temukan aroma yang terasa seperti dirimu
        </h1>
        <p className="mt-3 max-w-[440px] text-xs leading-5 text-[#67574c] sm:mt-4 sm:text-base sm:leading-7">
          Parfum pilihan untuk menemani setiap suasana.
        </p>
        <a
          className="mt-4 inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-[#fffaf5] px-4 text-xs font-medium text-[#8b4926] shadow-sm transition-colors hover:bg-white sm:mt-6 sm:min-h-12 sm:gap-3 sm:px-5 sm:text-sm"
          href="#products"
        >
          Jelajahi <Icon name="arrow" size={16} />
        </a>
      </div>
      <div
        aria-label="Ruang foto parfum"
        className="aspect-[4/5] w-full rounded-2xl bg-[#f8eee6] sm:aspect-[4/3]"
        role="img"
      />
    </section>
  )
}
