import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import Icon from '../../components/shared/Icon'
import { useAuth } from '../../utils/AuthContext'
import useDocumentSeo from '../../utils/useDocumentSeo'

const navigation = [
  { id: 'overview', to: '/admin', label: 'Statistik', icon: 'trendingUp' },
  { id: 'products', to: '/admin/products', label: 'Kelola Produk', icon: 'bottle' },
  { id: 'gallery', to: '/admin/gallery', label: 'Galeri Produk', icon: 'image' },
  { id: 'categories', to: '/admin/categories', label: 'Kategori', icon: 'filter' },
  { id: 'orders', to: '/admin/orders', label: 'Pesanan', icon: 'bag' },
]

const ADMIN_TITLES = {
  overview: 'Statistik Penjualan',
  products: 'Kelola Produk',
  gallery: 'Galeri Produk',
  categories: 'Kategori',
  orders: 'Pesanan',
}

function resolveActiveMenuId(pathname) {
  const normalized = pathname.replace(/\/+$/, '')
  if (normalized === '/admin/products') return 'products'
  if (normalized === '/admin/gallery') return 'gallery'
  if (normalized === '/admin/categories') return 'categories'
  if (normalized === '/admin/orders') return 'orders'
  return 'overview'
}

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const activePage = resolveActiveMenuId(location.pathname)

  useDocumentSeo({
    title: `${ADMIN_TITLES[activePage] || 'Dashboard'} — Admin Aromatic`,
    description:
      'Panel admin Aromatic untuk mengelola produk, galeri, kategori, pesanan, dan statistik penjualan.',
  })

  async function handleLogout() {
    await logout()
    navigate('/login')
  }

  function handleAddProduct() {
    navigate('/admin/products?add=1')
  }

  return (
    <div className="min-h-screen bg-[#faf8fd] text-[#181322]">
      <aside className="fixed inset-y-0 left-0 hidden w-[248px] flex-col border-r border-[#eae2f3] bg-white px-5 py-6 lg:flex">
        <Link
          className="text-lg font-extrabold tracking-tight text-[#181322]"
          to="/"
        >
          Aromatic
        </Link>
        <p className="mt-1 text-xs text-[#6e677a]">Panel pengelolaan</p>

        <nav aria-label="Navigasi admin" className="mt-8 space-y-1">
          {navigation.map((item) => (
            <Link
              aria-current={activePage === item.id ? 'page' : undefined}
              className={`flex min-h-10 w-full items-center gap-3 rounded-xl px-3 text-left text-sm transition-colors ${
                activePage === item.id
                  ? 'bg-[#f3edf9] font-semibold text-[#633e9e]'
                  : 'text-[#6e677a] hover:bg-[#faf7fd] hover:text-[#181322]'
              }`}
              key={item.id}
              to={item.to}
            >
              <Icon name={item.icon} size={18} />
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="mt-auto border-t border-[#eae2f3] pt-5">
          <p className="truncate text-sm font-medium text-[#181322]">
            {user?.name}
          </p>
          <p className="mt-1 truncate text-xs text-[#6e677a]">{user?.email}</p>
          <button
            className="mt-4 min-h-10 w-full rounded-lg border border-[#eae2f3] px-3 text-sm text-[#6e677a] transition-colors hover:bg-[#faf7fd] hover:text-[#181322]"
            onClick={handleLogout}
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
              <Link
                className="text-lg font-extrabold tracking-tight text-[#181322] lg:hidden"
                to="/"
              >
                Aromatic
              </Link>
              <p className="hidden text-sm text-[#6e677a] lg:block">
                Panel admin
              </p>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[#6b43a8] px-3 text-xs font-bold text-white transition-colors hover:bg-[#57348f] sm:min-h-10 sm:px-3.5 sm:text-sm"
                onClick={handleAddProduct}
                type="button"
              >
                <Icon name="plus" size={15} />
                <span className="hidden sm:inline">Tambah produk</span>
                <span className="sm:hidden">Produk</span>
              </button>
              <span className="hidden max-w-48 truncate text-sm text-[#6e677a] md:block">
                {user?.name}
              </span>
              <button
                className="min-h-10 rounded-lg border border-[#eae2f3] px-3 text-sm text-[#6e677a] transition-colors hover:bg-[#faf7fd] lg:hidden"
                onClick={handleLogout}
                type="button"
              >
                Keluar
              </button>
              <Link
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#633e9e] transition-colors hover:bg-[#f4effa]"
                to="/"
              >
                Lihat toko
              </Link>
            </div>
          </div>

          <nav
            aria-label="Navigasi admin"
            className="mt-4 flex gap-1 overflow-x-auto lg:hidden"
          >
            {navigation.map((item) => (
              <Link
                aria-current={activePage === item.id ? 'page' : undefined}
                className={`flex min-h-10 shrink-0 items-center gap-2 rounded-xl px-3 text-sm transition-colors ${
                  activePage === item.id
                    ? 'bg-[#f3edf9] font-semibold text-[#633e9e]'
                    : 'text-[#6e677a] hover:bg-[#faf7fd] hover:text-[#181322]'
                }`}
                key={item.id}
                to={item.to}
              >
                <Icon name={item.icon} size={16} />
                {item.label}
              </Link>
            ))}
          </nav>
        </header>

        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {/* Halaman admin dirender melalui Outlet React Router DOM */}
          <Outlet />
        </main>
      </div>
    </div>
  )
}
