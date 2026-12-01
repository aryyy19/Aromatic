import { useState } from 'react'
import Icon from './Icon'

export default function StoreHeader({
  activeTab,
  cartCount,
  onCartOpen,
  onSelectCategory,
  onTabChange,
  wishlistCount,
}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isNotifOpen, setIsNotifOpen] = useState(false)

  function handleNav(tab) {
    onTabChange(tab)
    setIsMenuOpen(false)
  }

  return (
    <header className="sticky top-0 z-30 border-b border-[#efeaf5]/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:h-[72px] sm:px-6 lg:px-8">
        {/* Mobile Hamburger */}
        <button
          aria-expanded={isMenuOpen}
          aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="flex h-10 w-10 items-center justify-center rounded-xl text-[#181322] transition-colors hover:bg-[#f4effa] md:hidden"
          onClick={() => {
            setIsMenuOpen((prev) => !prev)
            setIsNotifOpen(false)
          }}
          type="button"
        >
          <Icon name={isMenuOpen ? 'close' : 'menu'} size={22} />
        </button>

        {/* Brand Wordmark (centered/hidden compactly on mobile since Hero displays big PERFUME STORE, visible on tablet/desktop) */}
        <button
          className="hidden items-baseline gap-1.5 text-left md:flex"
          onClick={() => handleNav('home')}
          type="button"
        >
          <span className="text-lg font-extrabold tracking-tight text-[#181322]">
            PERFUME
          </span>
          <span className="text-lg font-extrabold tracking-tight text-[#633e9e]">
            STORE
          </span>
        </button>

        {/* Desktop Nav Links */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
          {[
            { id: 'home', label: 'Home' },
            { id: 'explore', label: 'Explore' },
            { id: 'wishlist', label: `Wishlist${wishlistCount > 0 ? ` (${wishlistCount})` : ''}` },
          ].map((item) => {
            const isActive = activeTab === item.id
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                type="button"
                className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-[#f3edf9] text-[#633e9e]'
                    : 'text-[#6e677a] hover:bg-[#faf7fd] hover:text-[#181322]'
                }`}
              >
                {item.label}
              </button>
            )
          })}
        </nav>

        {/* Right Actions */}
        <div className="relative flex items-center gap-2">
          <button
            aria-expanded={isNotifOpen}
            aria-label="Notifications"
            className="relative flex h-10 w-10 items-center justify-center rounded-full text-[#181322] transition-colors hover:bg-[#f4effa]"
            onClick={() => {
              setIsNotifOpen((prev) => !prev)
              setIsMenuOpen(false)
            }}
            type="button"
          >
            <Icon name="bell" size={21} />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#6b43a8] ring-2 ring-white" />
          </button>

          {/* Desktop Cart Button */}
          <button
            aria-label={`Open cart, ${cartCount} items`}
            className="hidden items-center gap-2 rounded-full bg-[#181322] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#2c233d] md:inline-flex"
            onClick={onCartOpen}
            type="button"
          >
            <Icon name="cart" size={18} />
            <span>Cart</span>
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#6b43a8] px-1.5 text-xs font-bold tabular-nums text-white">
              {cartCount}
            </span>
          </button>

          {/* Notification Popover */}
          {isNotifOpen && (
            <div className="absolute right-0 top-12 z-40 w-72 rounded-2xl border border-[#eae2f3] bg-white p-4 shadow-[0_14px_32px_rgba(24,19,34,0.12)]">
              <div className="flex items-center justify-between pb-2">
                <span className="text-xs font-bold tracking-wider text-[#181322] uppercase">
                  Updates
                </span>
                <button
                  className="text-xs font-semibold text-[#633e9e] hover:underline"
                  onClick={() => setIsNotifOpen(false)}
                  type="button"
                >
                  Close
                </button>
              </div>
              <div className="space-y-2.5 border-t border-[#f3edf9] pt-3 text-xs">
                <button
                  className="flex w-full items-start gap-2.5 rounded-xl bg-[#faf7fd] p-2.5 text-left transition-colors hover:bg-[#f3edf9]"
                  onClick={() => {
                    onSelectCategory('women')
                    setIsNotifOpen(false)
                  }}
                  type="button"
                >
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#efe7f7] text-[#633e9e]">
                    <Icon name="sparkles" size={14} />
                  </span>
                  <span>
                    <strong className="block font-semibold text-[#181322]">
                      Velvet Noir Eau de Parfum
                    </strong>
                    <span className="text-[#6e677a]">
                      New arrival back in stock — 50 ml edition.
                    </span>
                  </span>
                </button>
                <div className="rounded-xl p-2 text-[#6e677a]">
                  Free gift wrapping on all <strong className="text-[#181322]">Gift Sets</strong> orders this week.
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {isMenuOpen && (
        <nav
          aria-label="Mobile navigation menu"
          className="border-t border-[#efeaf5] bg-white px-4 pb-4 pt-2 shadow-lg md:hidden"
        >
          <div className="flex flex-col gap-1">
            {[
              { id: 'home', label: 'Home' },
              { id: 'explore', label: 'Explore Scents' },
              { id: 'wishlist', label: `Wishlist (${wishlistCount})` },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                type="button"
                className={`rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition-colors ${
                  activeTab === item.id
                    ? 'bg-[#f3edf9] text-[#633e9e]'
                    : 'text-[#181322] hover:bg-[#faf7fd]'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              className="rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold text-[#181322] hover:bg-[#faf7fd]"
              onClick={() => {
                setIsMenuOpen(false)
                onCartOpen()
              }}
              type="button"
            >
              Shopping Cart ({cartCount})
            </button>
          </div>
        </nav>
      )}
    </header>
  )
}
