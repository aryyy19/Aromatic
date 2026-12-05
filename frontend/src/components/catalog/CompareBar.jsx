import Icon from '../common/Icon'
import ProductImage from './ProductImage'

export default function CompareBar({
  compareNotice,
  compareProducts,
  hideOnMobile = false,
  onClear,
  onOpenCompare,
  onRemove,
}) {
  if (compareProducts.length === 0) return null

  return (
    <div
      className={`pointer-events-none fixed inset-x-0 bottom-[86px] z-30 px-4 md:bottom-5 ${
        hideOnMobile ? 'hidden md:block' : ''
      }`}
    >
      <div className="pointer-events-auto mx-auto max-w-3xl rounded-2xl border border-[#dfd2ef] bg-white/95 p-3 shadow-[0_14px_34px_rgba(24,19,34,0.18)] backdrop-blur-md">
        {compareNotice && (
          <p
            className="mb-2 rounded-xl bg-[#fff7e6] px-3 py-1.5 text-xs font-semibold text-[#9a6700]"
            role="status"
          >
            {compareNotice}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto">
            {compareProducts.map((product) => (
              <div
                className="flex shrink-0 items-center gap-2 rounded-xl border border-[#efeaf5] bg-[#faf7fd] py-1 pl-1 pr-2"
                key={product.id}
              >
                <div className="h-9 w-9 overflow-hidden rounded-lg bg-[#f3edf9]">
                  <ProductImage product={product} />
                </div>
                <span className="max-w-24 truncate text-xs font-bold text-[#181322]">
                  {product.name}
                </span>
                <button
                  aria-label={`Hapus ${product.name} dari perbandingan`}
                  className="flex h-5 w-5 items-center justify-center rounded-full text-[#7c7488] hover:bg-[#eae0f6] hover:text-[#181322]"
                  onClick={() => onRemove(product.id)}
                  type="button"
                >
                  <Icon name="close" size={12} strokeWidth={2.4} />
                </button>
              </div>
            ))}

            <span className="shrink-0 text-[11px] font-semibold text-[#6e677a]">
              {compareProducts.length}/3 dipilih
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              className="rounded-xl px-2.5 py-2 text-xs font-semibold text-[#6e677a] hover:bg-[#f4effa] hover:text-[#181322]"
              onClick={onClear}
              type="button"
            >
              Bersihkan
            </button>
            <button
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#6b43a8] px-4 py-2 text-xs font-bold tracking-wider text-white uppercase shadow-sm transition-colors hover:bg-[#57348f]"
              onClick={onOpenCompare}
              type="button"
            >
              <Icon name="compare" size={14} />
              <span>Bandingkan ({compareProducts.length})</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
