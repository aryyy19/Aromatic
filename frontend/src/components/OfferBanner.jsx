import Icon from './Icon'

export default function OfferBanner() {
  return (
    <section
      aria-labelledby="offer-title"
      className="my-8 flex items-center justify-between gap-4 rounded-3xl bg-[#f4e3d7] px-5 py-6 sm:my-12 sm:px-8 sm:py-8"
    >
      <div className="max-w-xl">
        <p className="mb-2 text-xs text-[#754a34]">Pilihan Farfume</p>
        <h2
          className="font-serif text-xl font-normal leading-tight text-[#332820] sm:text-3xl"
          id="offer-title"
        >
          Satu aroma, banyak cerita
        </h2>
        <p className="mb-0 mt-2 text-xs leading-5 text-[#67574c] sm:mt-3 sm:text-sm sm:leading-6">
          Temukan parfum pilihan untuk menemani momen spesial.
        </p>
        <a
          className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-full bg-[#fffaf5] px-4 text-xs font-medium text-[#8b4926] transition-colors hover:bg-white sm:mt-5 sm:min-h-11 sm:text-sm"
          href="#products"
        >
          Jelajahi koleksi <Icon name="arrow" size={16} />
        </a>
      </div>
      <span
        aria-hidden="true"
        className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#f8eee6] text-[#8b684f] sm:h-20 sm:w-20"
      >
        <Icon name="bottle" size={24} />
      </span>
    </section>
  )
}
