import { useState } from 'react'
import Icon from '../admin/AdminIcon'

// Fungsi getInitials menangani satu langkah pada fitur terkait.
function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'PS'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

export default function StoreHeader({
  activeTab,
  cartCount,
  compareCount = 0,
  isAdmin = false,
  isCompareActive = false,
  onCartOpen,
  onCompareOpen,
  onLoginClick,
  onOpenAdmin,
  onProfileOpen,
  onTabChange,
  user,
}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  // Fungsi handleNav menangani satu langkah pada fitur terkait.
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
          aria-label={isMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          className="flex h-10 w-10 items-center justify-center rounded-xl text-[#181322] transition-colors hover:bg-[#f4effa] md:hidden"
          onClick={() => {
            setIsMenuOpen((prev) => !prev)
          }}
          type="button"
        >
          <Icon name={isMenuOpen ? 'close' : 'menu'} size={22} />
        </button>

        {/* Brand Wordmark (centered/hidden compactly on mobile since Hero displays big Aromatic, visible on tablet/desktop) */}
        <button
          className="hidden items-baseline gap-1.5 text-left md:flex"
          onClick={() => handleNav('home')}
          type="button"
        >
          <span className="text-lg font-extrabold tracking-tight text-[#181322]">
            Aromatic
          </span>
        </button>

        {/* Desktop Nav Links */}
        <nav aria-label="Navigasi utama" className="hidden items-center gap-1 md:flex">
          {[
            { id: 'home', label: 'Beranda' },
            { id: 'explore', label: 'Katalog' },
          ].map((item) => {
            const isActive = activeTab === item.id
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                type="button"
                className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${isActive
                    ? 'bg-[#f3edf9] text-[#633e9e]'
                    : 'text-[#6e677a] hover:bg-[#faf7fd] hover:text-[#181322]'
                  }`}
              >
                {item.label}
              </button>
            )
          })}
          {onCompareOpen && (
            <button
              onClick={() => {
                setIsMenuOpen(false)
                onCompareOpen()
              }}
              type="button"
              className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                isCompareActive
                  ? 'bg-[#f3edf9] text-[#633e9e]'
                  : 'text-[#6e677a] hover:bg-[#faf7fd] hover:text-[#181322]'
              }`}
            >
              Bandingkan{compareCount > 0 ? ` (${compareCount})` : ''}
            </button>
          )}
        </nav>

        {/* Right Actions */}
        <div className="relative flex items-center gap-2">
          {/* Desktop Cart OR Admin Panel Button */}
          {isAdmin ? (
            <button
              className="inline-flex h-10 w-10 items-center justify-center gap-2 rounded-full bg-[#181322] text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#2c233d] md:h-auto md:w-auto md:px-4 md:py-2"
              onClick={onOpenAdmin}
              type="button"
            >
              <Icon name="shield" size={17} />
              <span className="hidden md:inline">Panel Admin</span>
            </button>
          ) : (
            <button
              aria-label={`Buka keranjang, ${cartCount} item`}
              className="inline-flex h-10 w-10 items-center justify-center gap-2 rounded-full bg-[#181322] text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#2c233d] md:h-auto md:w-auto md:px-4 md:py-2"
              onClick={onCartOpen}
              type="button"
            >
              <Icon name="cart" size={18} />
              <span className="hidden md:inline">Keranjang</span>
              <span className="hidden h-5 min-w-5 items-center justify-center rounded-full bg-[#6b43a8] px-1.5 text-xs font-bold tabular-nums text-white md:flex">
                {cartCount}
              </span>
            </button>
          )}

          {/* Masuk / Profil Button right beside Keranjang */}
          {user ? (
            <button
              aria-label={`Buka sidebar profil ${user.name}`}
              className="inline-flex items-center gap-2 rounded-full border border-[#e3d7f3] bg-[#f4effa] py-1.5 pl-1.5 pr-3 text-xs font-bold text-[#181322] transition-colors hover:border-[#633e9e] hover:bg-[#ebe1f7] sm:pr-3.5 sm:text-sm"
              onClick={() => {
                setIsMenuOpen(false)
                onProfileOpen()
              }}
              title={user.name}
              type="button"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#633e9e] text-[11px] font-extrabold text-white">
                {getInitials(user.name)}
              </span>
              <span>Profil</span>
            </button>
          ) : (
            <button
              aria-label="Masuk ke akun"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#dfd3ef] bg-white px-3.5 py-2 text-xs font-bold text-[#181322] transition-colors hover:border-[#633e9e] hover:bg-[#f4effa] hover:text-[#633e9e] sm:px-4 sm:text-sm"
              onClick={() => {
                setIsMenuOpen(false)
                onLoginClick()
              }}
              type="button"
            >
              <Icon name="login" size={16} />
              <span>Masuk</span>
            </button>
          )}

        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {isMenuOpen && (
        <nav
          aria-label="Menu navigasi mobile"
          className="border-t border-[#efeaf5] bg-white px-4 pb-4 pt-2 shadow-lg md:hidden"
        >
          <div className="flex flex-col gap-1">
            {[
              { id: 'home', label: 'Beranda' },
              { id: 'explore', label: 'Katalog' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                type="button"
                className={`rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition-colors ${activeTab === item.id
                    ? 'bg-[#f3edf9] text-[#633e9e]'
                    : 'text-[#181322] hover:bg-[#faf7fd]'
                  }`}
              >
                {item.label}
              </button>
            ))}
            {onCompareOpen && (
              <button
                className={`rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition-colors ${
                  isCompareActive
                    ? 'bg-[#f3edf9] text-[#633e9e]'
                    : 'text-[#181322] hover:bg-[#faf7fd]'
                }`}
                onClick={() => {
                  setIsMenuOpen(false)
                  onCompareOpen()
                }}
                type="button"
              >
                Bandingkan Produk ({compareCount})
              </button>
            )}
            {isAdmin ? (
              <button
                className="flex items-center gap-2 rounded-xl bg-[#181322] px-3.5 py-2.5 text-left text-sm font-semibold text-white hover:bg-[#2c233d]"
                onClick={() => {
                  setIsMenuOpen(false)
                  onOpenAdmin?.()
                }}
                type="button"
              >
                <Icon name="shield" size={16} />
                <span>Buka Panel Admin</span>
              </button>
            ) : (
              <button
                className="rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold text-[#181322] hover:bg-[#faf7fd]"
                onClick={() => {
                  setIsMenuOpen(false)
                  onCartOpen()
                }}
                type="button"
              >
                Keranjang Belanja ({cartCount})
              </button>
            )}
            <button
              className="rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold text-[#633e9e] hover:bg-[#f3edf9]"
              onClick={() => {
                setIsMenuOpen(false)
                if (user) {
                  onProfileOpen()
                } else {
                  onLoginClick()
                }
              }}
              type="button"
            >
              {user ? `Profil (${user.name})` : 'Masuk / Daftar'}
            </button>
          </div>
        </nav>
      )}
    </header>
  )
}
