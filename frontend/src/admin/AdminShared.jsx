import Icon from '../components/Icon'

export const inputClass =
  'min-h-11 w-full rounded-lg border border-[#ded5ca] bg-white px-3 text-sm text-[#332820] outline-none transition-colors focus:border-[#a45a32]'

export const primaryButtonClass =
  'inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-[#8b4926] px-4 text-sm font-medium text-white transition-colors hover:bg-[#713a20] disabled:cursor-not-allowed disabled:opacity-60'

export const secondaryButtonClass =
  'inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-[#ded5ca] bg-white px-4 text-sm text-[#675a4e] transition-colors hover:bg-[#f8f2ec] disabled:cursor-not-allowed disabled:opacity-60'

export function PageHeading({ action, description, title }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-serif text-3xl font-normal text-[#2c241e]">
          {title}
        </h1>
        {description && (
          <p className="mb-0 mt-2 max-w-2xl text-sm leading-6 text-[#675a4e]">
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  )
}

export function AlertMessage({ children, onRetry, tone = 'error' }) {
  const styles =
    tone === 'success'
      ? 'border-[#bfd2c3] bg-[#f1f7f1] text-[#365b3d]'
      : 'border-[#e5b7ad] bg-[#fff4f1] text-[#8b3429]'

  return (
    <div
      className={`flex flex-col gap-3 rounded-xl border px-4 py-3 text-sm leading-6 sm:flex-row sm:items-center sm:justify-between ${styles}`}
      role={tone === 'error' ? 'alert' : 'status'}
    >
      <span>{children}</span>
      {onRetry && (
        <button
          className="min-h-9 shrink-0 rounded-lg border border-current px-3 text-sm"
          onClick={onRetry}
          type="button"
        >
          Coba lagi
        </button>
      )}
    </div>
  )
}

export function LoadingState({ label = 'Memuat data…' }) {
  return (
    <div
      aria-live="polite"
      className="flex min-h-48 items-center justify-center gap-3 rounded-xl border border-[#e7dfd5] bg-[#fffdf9] text-sm text-[#675a4e]"
    >
      <Icon className="animate-spin" name="grid" size={16} />
      {label}
    </div>
  )
}

export function EmptyState({ children }) {
  return (
    <div className="rounded-xl border border-dashed border-[#d9cfc3] bg-[#fffdf9] px-5 py-12 text-center text-sm leading-6 text-[#675a4e]">
      {children}
    </div>
  )
}

export function Pagination({ currentPage, lastPage, onChange, total }) {
  if (!lastPage || lastPage <= 1) {
    return (
      <p className="mt-4 text-xs text-[#81766c]">
        {total ?? 0} data
      </p>
    )
  }

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
      <p className="text-xs text-[#81766c]">
        Halaman {currentPage} dari {lastPage} · {total} data
      </p>
      <div className="flex gap-2">
        <button
          className={secondaryButtonClass}
          disabled={currentPage <= 1}
          onClick={() => onChange(currentPage - 1)}
          type="button"
        >
          Sebelumnya
        </button>
        <button
          className={secondaryButtonClass}
          disabled={currentPage >= lastPage}
          onClick={() => onChange(currentPage + 1)}
          type="button"
        >
          Berikutnya
        </button>
      </div>
    </div>
  )
}
