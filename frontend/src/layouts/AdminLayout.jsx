import { Outlet, useLocation, useMatch, useNavigate } from 'react-router-dom'
import AdminFrame from './AdminFrame'
import { useAuth } from '../utils/AuthContext'
import { OrderProvider } from '../utils/OrderContext'
import useDocumentSeo from '../utils/useDocumentSeo'

const ADMIN_TITLES = {
  overview: 'Dashboard',
  products: 'Kelola Produk',
  'product-new': 'Tambah Produk Baru',
  'product-edit': 'Edit Produk',
  categories: 'Kategori',
  orders: 'Pesanan',
}

const SECTION_PATHS = {
  overview: '/admin',
  products: '/admin/products',
  categories: '/admin/categories',
  orders: '/admin/orders',
}

// Tampilkan navigasi admin dan letakkan halaman aktif pada Outlet.
export default function AdminLayout() {
  const auth = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const editing = useMatch('/admin/products/:id/edit')
  const adding = useMatch('/admin/products/new')
  const section = pathname.split('/')[2] || 'overview'
  const view = editing ? 'product-edit' : adding ? 'product-new' : section
  useDocumentSeo({ title: (ADMIN_TITLES[view] || 'Dashboard') + ' — Admin Aromatic',
    description: 'Panel admin Aromatic untuk mengelola produk, kategori, pesanan, dan statistik penjualan.' })
  const onNavigate = id => navigate(SECTION_PATHS[id] || '/admin')
  const onBack = () => window.history.length > 1 ? navigate(-1) : navigate('/admin/products')
  return (
    <OrderProvider token={auth.token}>
      <AdminFrame activePage={section} user={auth.user} onBack={editing || adding ? onBack : undefined}
        onNavigate={onNavigate} onAddProduct={() => navigate('/admin/products/new')}
        onLogout={async () => { await auth.logout(); navigate('/login') }}>
        <Outlet context={{ onNavigate }} />
      </AdminFrame>
    </OrderProvider>
  )
}
