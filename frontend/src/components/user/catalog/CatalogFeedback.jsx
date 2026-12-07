import Icon from '../../admin/AdminIcon'

// Fungsi ProductSkeletonGrid menangani satu langkah pada fitur terkait.
export function ProductSkeletonGrid() {
  return (
    <div
      aria-label="Memuat parfum"
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4"
    >
      {Array.from({ length: 4 }, (_, index) => (
        <div
          key={index}
          className="animate-pulse rounded-2xl border border-[#efeaf5] bg-white p-3"
        >
          <div className="aspect-square rounded-xl bg-[#f3edf9]" />
          <div className="mt-3 h-3 w-1/2 rounded bg-[#f7f3fb]" />
          <div className="mt-1.5 h-4 w-3/4 rounded bg-[#f3edf9]" />
          <div className="mt-3 h-7 w-full rounded-xl bg-[#f7f3fb]" />
        </div>
      ))}
    </div>
  )
}

// Fungsi EmptyCatalogState menangani satu langkah pada fitur terkait.
export function EmptyCatalogState({ actionLabel, message, onReset, title }) {
  return (
    <div className="flex min-h-56 flex-col items-center justify-center rounded-2xl border border-dashed border-[#dfd3ef] bg-[#fcfbfe] px-6 py-10 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f3edf9] text-[#633e9e]">
        <Icon name="search" size={20} />
      </span>
      <h3 className="mt-3 text-base font-bold text-[#181322]">{title}</h3>
      <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#6e677a] sm:text-sm">
        {message}
      </p>
      {onReset && (
        <button
          className="mt-5 rounded-full bg-[#6b43a8] px-5 py-2.5 text-xs font-bold tracking-wider text-white uppercase transition-colors hover:bg-[#57348f]"
          onClick={onReset}
          type="button"
        >
          {actionLabel || 'Tampilkan Semua Aroma'}
        </button>
      )}
    </div>
  )
}

