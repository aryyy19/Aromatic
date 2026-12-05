import Icon from '../shared/Icon'

export default function BottomNavigation({
  activeTab,
  cartCount,
  compareCount = 0,
  isCompareActive = false,
  onCartOpen,
  onCompareOpen,
  onTabChange,
}) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-3 z-30 flex justify-center px-4 md:hidden">
      <nav
        aria-label="Navigasi bawah mobile"
        className="pointer-events-auto flex h-[68px] w-full max-w-md items-center justify-around rounded-[20px] bg-[#181322] px-3 text-white shadow-[0_12px_28px_rgba(24,19,34,0.24)]"
      >
        {[
          { id: 'home', label: 'BERANDA', icon: 'home' },
          { id: 'explore', label: 'KATALOG', icon: 'search' },
        ].map((item) => {
          const isActive = !isCompareActive && activeTab === item.id
          return (
            <button
              key={item.id}
              aria-current={isActive ? 'page' : undefined}
              className="flex flex-1 flex-col items-center justify-center gap-1 py-1.5"
              onClick={() => onTabChange(item.id)}
              type="button"
            >
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-xl transition-colors ${
                  isActive
                    ? 'bg-[#e7dcf5] text-[#633e9e]'
                    : 'text-[#d4cde0] hover:text-white'
                }`}
              >
                <Icon
                  filled={item.id === 'home' && isActive}
                  name={item.icon}
                  size={18}
                  strokeWidth={1.8}
                />
              </span>
              <span
                className={`text-[10px] font-semibold tracking-wider ${
                  isActive ? 'text-white' : 'text-[#b8b0c7]'
                }`}
              >
                {item.label}
              </span>
            </button>
          )
        })}

        {onCompareOpen && (
          <button
            aria-current={isCompareActive ? 'page' : undefined}
            className="flex flex-1 flex-col items-center justify-center gap-1 py-1.5"
            onClick={onCompareOpen}
            type="button"
          >
            <span
              className={`relative flex h-8 w-8 items-center justify-center rounded-xl transition-colors ${
                isCompareActive
                  ? 'bg-[#e7dcf5] text-[#633e9e]'
                  : 'text-[#d4cde0] hover:text-white'
              }`}
            >
              <Icon name="compare" size={18} strokeWidth={1.8} />
              {compareCount > 0 && (
                <span className="absolute -right-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#7c52bd] px-1 text-[9px] font-bold tabular-nums text-white">
                  {compareCount}
                </span>
              )}
            </span>
            <span
              className={`text-[10px] font-semibold tracking-wider ${
                isCompareActive ? 'text-white' : 'text-[#b8b0c7]'
              }`}
            >
              BANDINGKAN
            </span>
          </button>
        )}

        <button
          aria-label={`Keranjang, ${cartCount} item`}
          className="flex flex-1 flex-col items-center justify-center gap-1 py-1.5"
          onClick={onCartOpen}
          type="button"
        >
          <span className="relative flex h-8 w-8 items-center justify-center rounded-xl text-[#d4cde0] transition-colors hover:text-white">
            <Icon name="cart" size={18} strokeWidth={1.8} />
            {cartCount > 0 && (
              <span className="absolute -right-2 -top-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[#7c52bd] px-1 text-[10px] font-bold tabular-nums text-white">
                {cartCount}
              </span>
            )}
          </span>
          <span className="text-[10px] font-semibold tracking-wider text-[#b8b0c7]">
            KERANJANG
          </span>
        </button>
      </nav>
    </div>
  )
}
