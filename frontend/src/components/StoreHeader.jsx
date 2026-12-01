import { useState } from 'react'
import Icon from './Icon'

export default function StoreHeader({ cartCount, onCartOpen }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  function closeMenu() {
    setIsMenuOpen(false)
  }

  return (
    <header className="relative mx-auto flex min-h-[72px] max-w-[1280px] items-center justify-between gap-3 border-b border-[#efe5db] px-4 sm:gap-8 sm:px-8">
      <button
        aria-expanded={isMenuOpen}
        aria-label={isMenuOpen ? 'Tutup menu' : 'Buka menu'}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#fffdf9] text-[#55483d] shadow-sm sm:hidden"
        onClick={() => setIsMenuOpen((isOpen) => !isOpen)}
        type="button"
      >
        <Icon name={isMenuOpen ? 'close' : 'menu'} />
      </button>

      <a
        aria-label="Farfume, beranda"
        className="mr-auto flex w-fit shrink-0 flex-col text-[#1f1b16] sm:mr-0"
        href="#home"
      >
        <span className="font-serif text-lg font-semibold leading-none tracking-[0.04em]">
          FARFUME
        </span>
        <small className="mt-1 text-xs text-[#81766c]">Parfum pilihan untukmu</small>
      </a>

      <nav
        aria-label="Navigasi utama"
        className="ml-auto hidden items-center gap-8 text-sm text-[#675a4e] sm:flex"
      >
        <a className="transition-colors hover:text-[#1f1b16]" href="#home">Beranda</a>
        <a className="transition-colors hover:text-[#1f1b16]" href="#categories">Kategori</a>
        <a className="transition-colors hover:text-[#1f1b16]" href="#products">Koleksi</a>
        <a className="transition-colors hover:text-[#1f1b16]" href="#about">Tentang</a>
      </nav>

      <button
        aria-label={`Buka keranjang, ${cartCount} item`}
        className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-[#fffdf9] text-[#55483d] shadow-sm transition-colors hover:bg-[#f4e3d7] sm:w-auto sm:gap-2 sm:px-4"
        onClick={onCartOpen}
        type="button"
      >
        <Icon name="bag" />
        {cartCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#d8793f] px-1 text-xs tabular-nums text-white sm:static sm:bg-transparent sm:p-0 sm:text-[#332820]">
            {cartCount}
          </span>
        )}
      </button>

      {isMenuOpen && (
        <nav
          aria-label="Menu"
          className="absolute inset-x-4 top-full z-20 flex flex-col gap-1 rounded-2xl border border-[#efe5db] bg-[#fffdf9] p-2 shadow-[0_8px_24px_rgba(70,49,32,0.08)] sm:hidden"
        >
          <a className="rounded-lg px-3 py-2 text-sm text-[#5e554a] hover:bg-[#f4e3d7]" href="#home" onClick={closeMenu}>Beranda</a>
          <a className="rounded-lg px-3 py-2 text-sm text-[#5e554a] hover:bg-[#f4e3d7]" href="#categories" onClick={closeMenu}>Kategori</a>
          <a className="rounded-lg px-3 py-2 text-sm text-[#5e554a] hover:bg-[#f4e3d7]" href="#products" onClick={closeMenu}>Koleksi parfum</a>
          <a className="rounded-lg px-3 py-2 text-sm text-[#5e554a] hover:bg-[#f4e3d7]" href="#about" onClick={closeMenu}>Tentang Farfume</a>
          <button
            className="rounded-lg px-3 py-2 text-left text-sm text-[#5e554a] hover:bg-[#f4e3d7]"
            onClick={() => {
              closeMenu()
              onCartOpen()
            }}
            type="button"
          >
            Keranjang ({cartCount})
          </button>
        </nav>
      )}
    </header>
  )
}
