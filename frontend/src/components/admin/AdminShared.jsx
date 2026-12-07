import Icon from '../shared/Icon'

export const inputClass =
  'min-h-11 w-full rounded-lg border border-lavender-border bg-white px-3 text-sm text-ink outline-none transition-colors placeholder:text-ink-soft focus:border-violet-brand'

export const primaryButtonClass =
  'inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-violet-button px-4 text-sm font-semibold text-white transition-colors hover:bg-violet-hover disabled:cursor-not-allowed disabled:opacity-60'

export const secondaryButtonClass =
  'inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-lavender-border bg-white px-4 text-sm text-ink-muted transition-colors hover:bg-lavender-surface hover:text-violet-brand disabled:cursor-not-allowed disabled:opacity-60'

export function PageHeading({ action, description, title }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          {title}
        </h1>
        {description && (
          <p className="mb-0 mt-2 max-w-2xl text-sm leading-6 text-ink-muted">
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
      ? 'border-[#c9ddcd] bg-[#f2f8f3] text-[#365b3d]'
      : 'border-[#f1c4cd] bg-[#fdf2f4] text-[#b42c47]'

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
      className="flex min-h-48 items-center justify-center gap-3 rounded-xl border border-lavender-border bg-white text-sm text-ink-muted"
    >
      <Icon className="animate-spin" name="grid" size={16} />
      {label}
    </div>
  )
}

export function EmptyState({ children }) {
  return (
    <div className="rounded-xl border border-dashed border-[#dfd3ef] bg-white px-5 py-12 text-center text-sm leading-6 text-ink-muted">
      {children}
    </div>
  )
}

export function NumberedPagination({ currentPage = 1, lastPage = 1, onChange, ariaLabel = 'Halaman produk' }) {
  const pages = lastPage <= 7 ? Array.from({ length: lastPage }, (_, index) => index + 1)
    : [...new Set([1, currentPage - 1, currentPage, currentPage + 1, lastPage])].filter((page) => page >= 1 && page <= lastPage).sort((a, b) => a - b)
  const arrowClass = 'flex h-10 w-10 items-center justify-center rounded-lg border border-[#e9e4ee] text-violet-brand hover:bg-[#faf7fd] disabled:cursor-not-allowed disabled:opacity-40'
  return (
    <nav aria-label={ariaLabel} className="flex flex-wrap items-center justify-center gap-2 py-5">
      <button type="button" aria-label="Halaman sebelumnya" className={arrowClass} disabled={currentPage <= 1} onClick={() => onChange(currentPage - 1)}><Icon name="chevronLeft" size={18} /></button>
      {pages.map((page, index) => <span key={page} className="inline-flex items-center gap-2">
        {index > 0 && page - pages[index - 1] > 1 && <span aria-hidden="true" className="text-[#7c7488]">…</span>}
        <button type="button" aria-label={'Halaman ' + page} aria-current={page === currentPage ? 'page' : undefined} onClick={() => onChange(page)} className={`h-10 min-w-10 rounded-lg border px-2 text-sm ${page === currentPage ? 'border-violet-brand bg-violet-brand font-semibold text-white' : 'border-[#e9e4ee] text-violet-brand hover:bg-[#faf7fd]'}`}>{page}</button>
      </span>)}
      <button type="button" aria-label="Halaman berikutnya" className={arrowClass} disabled={currentPage >= lastPage} onClick={() => onChange(currentPage + 1)}><Icon name="chevronRight" size={18} /></button>
    </nav>
  )
}
