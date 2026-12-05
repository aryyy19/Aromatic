import { useState } from 'react'
import Icon from '../shared/Icon'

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
  isCompareActive = false,
  onCartOpen,
  onCompareOpen,
  onLoginClick,
  onProfileOpen,
  onTabChange,
  user,
}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  // Navigasi tab utama dan tutup drawer mobile
  function handleNav(tab) {
    onTabChange(tab)
    setIsMenuOpen(false)
  }

  return (
    <header className="sticky top-0 z-30 border-b border-[#efeaf5] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Tombol menu hamburger khusus mobile */}
        <button
          aria-expanded={isMenuOpen}
          aria-label={isMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          className="flex h-10 w-10 items-center justify-center rounded-xl text-[#181322] transition-colors hover:bg-[#f4effa] md:hidden"
          onClick={() => setIsMenuOpen((prev) => !prev)}
          type="button"
        >
          <Icon name={isMenuOpen ? 'close' : 'menu'} size={22} />
        </button>

        {/* Logo merek Aromatic */}
        <button
          className="text-left"
          onClick={() => handleNav('home')}
          type="button"
        >
          <span className="text-lg font-extrabold tracking-tight text-[#181322]">
            Aromatic
          </span>
        </button>

        {/* Menu navigasi desktop */}
        <nav aria-label="Navigasi utama" className="hidden items-center gap-2 md:flex">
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

        {/* Aksi kanan: Keranjang dan Profil/Masuk */}
        <div className="flex items-center gap-2.5">
          <button
            aria-label={`Buka keranjang, ${cartCount} item`}
            className="hidden items-center gap-2 rounded-full bg-[#181322] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#2c233d] md:inline-flex"
            onClick={onCartOpen}
            type="button"
          >
            <Icon name="cart" size={17} />
            <span>Keranjang</span>
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#6b43a8] px-1.5 text-xs font-bold tabular-nums text-white">
              {cartCount}
            </span>
          </button>

          {user ? (
            <button
              aria-label={`Buka profil ${user.name}`}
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

      {/* Drawer menu mobile */}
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
                className={`rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition-colors ${
                  activeTab === item.id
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
                Bandingkan{compareCount > 0 ? ` (${compareCount})` : ''}
              </button>
            )}

            <button
              className="rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold text-[#181322] hover:bg-[#faf7fd]"
              onClick={() => {
                setIsMenuOpen(false)
                onCartOpen()
              }}
              type="button"
            >
              Keranjang ({cartCount})
            </button>
          </div>
        </nav>
      )}
    </header>
  )
}
