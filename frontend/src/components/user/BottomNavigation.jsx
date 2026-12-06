import Icon from '../admin/AdminIcon'

export default function BottomNavigation({
  activeTab,
  compareCount = 0,
  isCompareActive = false,
  onCompareOpen,
  onTabChange,
}) {
  const navItems = [
    { id: 'home', label: 'BERANDA', icon: 'home' },
    { id: 'explore', label: 'KATALOG', icon: 'search' },
  ]

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-3 z-30 flex justify-center px-4 md:hidden">
      <nav
        aria-label="Navigasi bawah mobile"
        className="pointer-events-auto flex h-[70px] w-full max-w-md items-center justify-around rounded-[22px] bg-[#181322] px-3 text-white shadow-[0_14px_32px_rgba(24,19,34,0.28)]"
      >
        {navItems.map((item) => {
          const isActive = activeTab === item.id
          return (
            <button
              key={item.id}
              aria-current={isActive ? 'page' : undefined}
              className="flex flex-1 flex-col items-center justify-center gap-1 py-1.5"
              onClick={() => onTabChange(item.id)}
              type="button"
            >
              <span
                className={`relative flex h-8 w-8 items-center justify-center rounded-xl transition-colors ${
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
            <span className={`relative flex h-8 w-8 items-center justify-center rounded-xl transition-colors ${isCompareActive ? 'bg-[#e7dcf5] text-[#633e9e]' : 'text-[#d4cde0] hover:text-white'}`}>
              <Icon name="compare" size={18} strokeWidth={1.8} />
              {compareCount > 0 && <span className="absolute -right-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#7c52bd] px-1 text-[9px] font-bold text-white">{compareCount}</span>}
            </span>
            <span className={`text-[10px] font-semibold tracking-wider ${isCompareActive ? 'text-white' : 'text-[#b8b0c7]'}`}>BANDINGKAN</span>
          </button>
        )}

      </nav>
    </div>
  )
}
