import { useState } from 'react'
import Icon from '../components/shared/Icon'

const navigation = [
  { id: 'overview', label: 'Dashboard', icon: 'grid' },
  { id: 'products', label: 'Kelola Produk', icon: 'bottle' },
  { id: 'categories', label: 'Kategori', icon: 'filter' },
  { id: 'orders', label: 'Pesanan', icon: 'bag' },
]

export default function AdminFrame({
  activePage,
  children,
  onBack,
  onAddProduct,
  onLogout,
  onNavigate,
  user,
}) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  // Fungsi handleSelectPage menangani satu langkah pada fitur terkait.
function handleSelectPage(pageId) {
    onNavigate(pageId)
    setIsMobileMenuOpen(false)
  }

  return (
    <div className="min-h-screen bg-[#faf8fd] text-[#181322]">
      {/* Desktop Side Navigation */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[252px] flex-col border-r border-[#eae2f3] bg-white px-5 py-6 lg:flex">
        <a
          className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-[#181322]"
          href="/"
        >
          <span>Aromatic</span>
          <span className="rounded-full bg-[#f3edf9] px-2.5 py-0.5 text-[11px] font-bold text-[#633e9e]">
            Admin
          </span>
        </a>
        <p className="mt-1 text-xs text-[#6e677a]">Panel pengelolaan toko</p>

        <nav aria-label="Navigasi admin" className="mt-7 space-y-1">
          {navigation.map((item) => {
            const isActive = activePage === item.id

            return (
              <button
                aria-current={isActive ? 'page' : undefined}
                className={`flex min-h-10 w-full items-center gap-3 rounded-xl px-3.5 text-left text-sm transition-colors ${
                  isActive
                    ? 'bg-[#f3edf9] font-semibold text-[#633e9e]'
                    : 'text-[#6e677a] hover:bg-[#faf7fd] hover:text-[#181322]'
                }`}
                key={item.id}
                onClick={() => handleSelectPage(item.id)}
                type="button"
              >
                <Icon name={item.icon} size={18} />
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>

        <div className="mt-auto space-y-3 border-t border-[#eae2f3] pt-5">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[#181322]">
              {user?.name || 'Admin'}
            </p>
            {user?.email && (
              <p className="mt-0.5 truncate text-xs text-[#6e677a]">
                {user.email}
              </p>
            )}
          </div>

          <button
            className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-[#eae2f3] px-3 text-sm font-medium text-[#6e677a] transition-colors hover:bg-[#faf7fd] hover:text-[#181322]"
            onClick={onLogout}
            type="button"
          >
            <Icon name="logout" size={16} />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* Main Column with Desktop Side Offset & Mobile Nav Menu */}
      <div className="lg:pl-[252px]">
        <header className="sticky top-0 z-20 border-b border-[#eae2f3] bg-white/95 backdrop-blur-xs">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2.5">
              <button
                aria-controls="admin-mobile-nav"
                aria-expanded={isMobileMenuOpen}
                aria-label={isMobileMenuOpen ? 'Tutup menu admin' : 'Buka menu admin'}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#eae2f3] text-[#181322] transition-colors hover:bg-[#f4effa] lg:hidden"
                onClick={() => setIsMobileMenuOpen((prev) => !prev)}
                type="button"
              >
                <Icon name={isMobileMenuOpen ? 'close' : 'menu'} size={20} />
              </button>

              <a
                className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-[#181322] lg:hidden"
                href="/"
              >
                <span>Aromatic</span>
                <span className="rounded-full bg-[#f3edf9] px-2.5 py-0.5 text-[11px] font-bold text-[#633e9e]">
                  Admin
                </span>
              </a>

              <p className="hidden text-sm font-medium text-[#6e677a] lg:block">
                Panel admin
              </p>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              {onAddProduct && (
                <button
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-[#6b43a8] px-3 text-xs font-bold text-white transition-colors hover:bg-[#57348f] sm:min-h-10 sm:px-3.5 sm:text-sm"
                  onClick={onAddProduct}
                  type="button"
                >
                  <Icon name="plus" size={15} />
                  <span className="hidden sm:inline">Tambah produk</span>
                  <span className="sm:hidden">Produk</span>
                </button>
              )}

              <a
                className="hidden h-10 items-center rounded-xl px-3 text-sm font-medium text-[#633e9e] transition-colors hover:bg-[#f4effa] lg:inline-flex"
                href="/"
              >
                Lihat toko
              </a>
            </div>
          </div>

          {isMobileMenuOpen && (
            <div
              className="border-t border-[#eae2f3] bg-white px-4 pb-4 pt-3 lg:hidden"
              id="admin-mobile-nav"
            >
              <nav aria-label="Navigasi admin mobile" className="space-y-1">
                {navigation.map((item) => {
                  const isActive = activePage === item.id

                  return (
                    <button
                      aria-current={isActive ? 'page' : undefined}
                      className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3.5 text-left text-sm transition-colors ${
                        isActive
                          ? 'bg-[#f3edf9] font-semibold text-[#633e9e]'
                          : 'text-[#6e677a] hover:bg-[#faf7fd] hover:text-[#181322]'
                      }`}
                      key={item.id}
                      onClick={() => handleSelectPage(item.id)}
                      type="button"
                    >
                      <Icon name={item.icon} size={18} />
                      <span>{item.label}</span>
                    </button>
                  )
                })}
              </nav>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#f2ecf9] pt-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#181322]">
                    {user?.name || 'Admin'}
                  </p>
                  {user?.email && (
                    <p className="truncate text-xs text-[#6e677a]">{user.email}</p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <a
                    className="inline-flex min-h-9 items-center rounded-xl border border-[#eae2f3] px-3 text-xs font-semibold text-[#633e9e] transition-colors hover:bg-[#f4effa]"
                    href="/"
                  >
                    Lihat toko
                  </a>
                  <button
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-[#eae2f3] px-3 text-xs font-semibold text-[#6e677a] transition-colors hover:bg-[#faf7fd] hover:text-[#181322]"
                    onClick={() => {
                      setIsMobileMenuOpen(false)
                      onLogout()
                    }}
                    type="button"
                  >
                    <Icon name="logout" size={14} />
                    <span>Keluar</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </header>

        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {onBack && <button
            type="button"
            onClick={onBack}
            aria-label="Kembali ke halaman sebelumnya"
            className="mb-5 inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#eae2f3] bg-white px-4 text-sm font-medium text-[#181322] transition-colors hover:bg-[#f4effa] focus-visible:outline-2 focus-visible:outline-[#633e9e]"
          >
            <Icon name="arrowLeft" size={16} />
            Kembali
          </button>}
          {children}
        </main>
      </div>
    </div>
  )
}
