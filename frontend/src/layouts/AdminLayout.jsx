import Icon from '../components/common/Icon'

const navigation = [
  { id: 'overview', label: 'Statistik', icon: 'trendingUp' },
  { id: 'products', label: 'Kelola Produk', icon: 'bottle' },
  { id: 'gallery', label: 'Galeri Produk', icon: 'image' },
  { id: 'categories', label: 'Kategori', icon: 'filter' },
  { id: 'orders', label: 'Pesanan', icon: 'bag' },
]

export default function AdminLayout({
  activePage,
  children,
  onAddProduct,
  onLogout,
  onNavigate,
  user,
}) {
  return (
    <div className="min-h-screen bg-[#faf8fd] text-[#181322]">
      <aside className="fixed inset-y-0 left-0 hidden w-[248px] flex-col border-r border-[#eae2f3] bg-white px-5 py-6 lg:flex">
        <a
          className="text-lg font-extrabold tracking-tight text-[#181322]"
          href="/"
        >
          Aromatic
        </a>
        <p className="mt-1 text-xs text-[#6e677a]">Panel pengelolaan</p>

        <nav aria-label="Navigasi admin" className="mt-8 space-y-1">
          {navigation.map((item) => (
            <button
              aria-current={activePage === item.id ? 'page' : undefined}
              className={`flex min-h-10 w-full items-center gap-3 rounded-xl px-3 text-left text-sm transition-colors ${
                activePage === item.id
                  ? 'bg-[#f3edf9] font-semibold text-[#633e9e]'
                  : 'text-[#6e677a] hover:bg-[#faf7fd] hover:text-[#181322]'
              }`}
              key={item.id}
              onClick={() => onNavigate(item.id)}
              type="button"
            >
              <Icon name={item.icon} size={18} />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="mt-auto border-t border-[#eae2f3] pt-5">
          <p className="truncate text-sm font-medium text-[#181322]">
            {user?.name}
          </p>
          <p className="mt-1 truncate text-xs text-[#6e677a]">{user?.email}</p>
          <button
            className="mt-4 min-h-10 w-full rounded-lg border border-[#eae2f3] px-3 text-sm text-[#6e677a] transition-colors hover:bg-[#faf7fd] hover:text-[#181322]"
            onClick={onLogout}
            type="button"
          >
            Keluar
          </button>
        </div>
      </aside>

      <div className="lg:pl-[248px]">
        <header className="border-b border-[#eae2f3] bg-white px-4 py-4 sm:px-8">
          <div className="flex items-center justify-between gap-4">
            <div>
              <a
                className="text-lg font-extrabold tracking-tight text-[#181322] lg:hidden"
                href="/"
              >
                Aromatic
              </a>
              <p className="hidden text-sm text-[#6e677a] lg:block">
                Panel admin
              </p>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              {onAddProduct && (
                <button
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[#6b43a8] px-3 text-xs font-bold text-white transition-colors hover:bg-[#57348f] sm:min-h-10 sm:px-3.5 sm:text-sm"
                  onClick={onAddProduct}
                  type="button"
                >
                  <Icon name="plus" size={15} />
                  <span className="hidden sm:inline">Tambah produk</span>
                  <span className="sm:hidden">Produk</span>
                </button>
              )}
              <span className="hidden max-w-48 truncate text-sm text-[#6e677a] md:block">
                {user?.name}
              </span>
              <button
                className="min-h-10 rounded-lg border border-[#eae2f3] px-3 text-sm text-[#6e677a] transition-colors hover:bg-[#faf7fd] lg:hidden"
                onClick={onLogout}
                type="button"
              >
                Keluar
              </button>
              <a
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#633e9e] transition-colors hover:bg-[#f4effa]"
                href="/"
              >
                Lihat toko
              </a>
            </div>
          </div>

          <nav
            aria-label="Navigasi admin"
            className="mt-4 flex gap-1 overflow-x-auto lg:hidden"
          >
            {navigation.map((item) => (
              <button
                aria-current={activePage === item.id ? 'page' : undefined}
                className={`flex min-h-10 shrink-0 items-center gap-2 rounded-xl px-3 text-sm transition-colors ${
                  activePage === item.id
                    ? 'bg-[#f3edf9] font-semibold text-[#633e9e]'
                    : 'text-[#6e677a] hover:bg-[#faf7fd] hover:text-[#181322]'
                }`}
                key={item.id}
                onClick={() => onNavigate(item.id)}
                type="button"
              >
                <Icon name={item.icon} size={16} />
                {item.label}
              </button>
            ))}
          </nav>
        </header>

        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  )
}
