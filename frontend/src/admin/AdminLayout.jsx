import Icon from '../components/Icon'

const navigation = [
  { id: 'overview', label: 'Ringkasan', icon: 'grid' },
  { id: 'products', label: 'Produk', icon: 'bottle' },
  { id: 'categories', label: 'Kategori', icon: 'filter' },
  { id: 'orders', label: 'Pesanan', icon: 'bag' },
]

export default function AdminLayout({
  activePage,
  children,
  onLogout,
  onNavigate,
  user,
}) {
  return (
    <div className="min-h-screen bg-[#f7f4ef] text-[#332820]">
      <aside className="fixed inset-y-0 left-0 hidden w-[248px] flex-col border-r border-[#e7dfd5] bg-[#fffdf9] px-5 py-6 lg:flex">
        <a
          className="font-serif text-xl tracking-[0.04em] text-[#2c241e]"
          href="/"
        >
          FARFUME
        </a>
        <p className="mt-1 text-xs text-[#81766c]">Panel pengelolaan</p>

        <nav aria-label="Navigasi admin" className="mt-10 space-y-1">
          {navigation.map((item) => (
            <button
              aria-current={activePage === item.id ? 'page' : undefined}
              className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm transition-colors ${
                activePage === item.id
                  ? 'bg-[#f4e3d7] font-medium text-[#713a20]'
                  : 'text-[#675a4e] hover:bg-[#f8f2ec]'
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

        <div className="mt-auto border-t border-[#eee7de] pt-5">
          <p className="truncate text-sm font-medium text-[#332820]">
            {user?.name}
          </p>
          <p className="mt-1 truncate text-xs text-[#81766c]">{user?.email}</p>
          <button
            className="mt-4 min-h-10 w-full rounded-lg border border-[#ded5ca] px-3 text-sm text-[#675a4e] transition-colors hover:bg-[#f8f2ec]"
            onClick={onLogout}
            type="button"
          >
            Keluar
          </button>
        </div>
      </aside>

      <div className="lg:pl-[248px]">
        <header className="border-b border-[#e7dfd5] bg-[#fffdf9] px-4 py-4 sm:px-8">
          <div className="flex items-center justify-between gap-4">
            <div>
              <a
                className="font-serif text-lg tracking-[0.04em] text-[#2c241e] lg:hidden"
                href="/"
              >
                FARFUME
              </a>
              <p className="hidden text-sm text-[#81766c] lg:block">
                Panel admin
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="hidden max-w-48 truncate text-sm text-[#675a4e] sm:block">
                {user?.name}
              </span>
              <button
                className="min-h-10 rounded-lg border border-[#ded5ca] px-3 text-sm text-[#675a4e] transition-colors hover:bg-[#f8f2ec] lg:hidden"
                onClick={onLogout}
                type="button"
              >
                Keluar
              </button>
              <a
                className="rounded-lg px-3 py-2 text-sm text-[#8b4926] transition-colors hover:bg-[#f8f2ec]"
                href="/"
              >
                Lihat toko
              </a>
            </div>
          </div>

          <nav
            aria-label="Navigasi admin"
            className="mt-4 flex gap-2 overflow-x-auto lg:hidden"
          >
            {navigation.map((item) => (
              <button
                aria-current={activePage === item.id ? 'page' : undefined}
                className={`flex min-h-10 shrink-0 items-center gap-2 rounded-lg px-3 text-sm transition-colors ${
                  activePage === item.id
                    ? 'bg-[#f4e3d7] font-medium text-[#713a20]'
                    : 'text-[#675a4e] hover:bg-[#f8f2ec]'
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

        <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-8 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  )
}
