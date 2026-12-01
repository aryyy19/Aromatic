import Icon from './Icon'

export default function BottomNavigation({ cartCount, onCartOpen }) {
  return (
    <nav
      aria-label="Navigasi bawah"
      className="fixed inset-x-4 bottom-3 z-30 flex h-16 items-center justify-around rounded-full border border-[#efe5db] bg-[#fffdf9] px-2 shadow-[0_8px_24px_rgba(70,49,32,0.12)] sm:hidden"
    >
      <a className="flex flex-1 flex-col items-center justify-center gap-1 py-2 text-xs font-medium text-[#b76334]" href="#home">
        <Icon name="home" size={18} />
        <span>Beranda</span>
      </a>
      <a className="flex flex-1 flex-col items-center justify-center gap-1 py-2 text-xs text-[#81766c]" href="#categories">
        <Icon name="grid" size={18} />
        <span>Kategori</span>
      </a>
      <button className="flex flex-1 flex-col items-center justify-center gap-1 py-2 text-xs text-[#81766c]" onClick={onCartOpen} type="button">
        <span className="relative">
          <Icon name="bag" size={18} />
          {cartCount > 0 && (
            <span className="absolute -right-3 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#d8793f] px-1 text-[10px] tabular-nums text-white">
              {cartCount}
            </span>
          )}
        </span>
        <span>Keranjang</span>
      </button>
      <a className="flex flex-1 flex-col items-center justify-center gap-1 py-2 text-xs text-[#81766c]" href="#about">
        <Icon name="user" size={18} />
        <span>Tentang</span>
      </a>
    </nav>
  )
}
