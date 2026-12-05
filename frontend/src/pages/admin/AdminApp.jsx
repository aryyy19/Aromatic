import { useState } from 'react'
import AdminLayout from '../../layouts/AdminLayout'
import AdminOverview from './AdminOverview'
import CategoryManagement from './CategoryManagement'
import OrderManagement from './OrderManagement'
import ProductGalleryPage from './ProductGalleryPage'
import ProductManagement from './ProductManagement'
import useDocumentSeo from '../../utils/useDocumentSeo'

const ADMIN_TITLES = {
  overview: 'Statistik Penjualan',
  products: 'Kelola Produk',
  gallery: 'Galeri Produk',
  categories: 'Kategori',
  orders: 'Pesanan',
}

export default function AdminApp({ auth, onNavigate }) {
  const [activePage, setActivePage] = useState('overview')
  const [addProductSignal, setAddProductSignal] = useState(0)

  useDocumentSeo({
    title: `${ADMIN_TITLES[activePage] || 'Dashboard'} — Admin Aromatic`,
    description: 'Panel admin Aromatic untuk mengelola produk, galeri, kategori, pesanan, dan statistik penjualan.',
  })

  async function handleLogout() {
    await auth.logout()
    onNavigate('/login')
  }

  function handleQuickAddProduct() {
    setActivePage('products')
    setAddProductSignal((prev) => prev + 1)
  }

  let page
  if (activePage === 'products') {
    page = (
      <ProductManagement
        addProductSignal={addProductSignal}
        token={auth.token}
      />
    )
  } else if (activePage === 'gallery') {
    page = <ProductGalleryPage token={auth.token} />
  } else if (activePage === 'categories') {
    page = <CategoryManagement token={auth.token} />
  } else if (activePage === 'orders') {
    page = <OrderManagement token={auth.token} />
  } else {
    page = (
      <AdminOverview
        onAddProduct={handleQuickAddProduct}
        onNavigate={setActivePage}
        token={auth.token}
      />
    )
  }

  return (
    <AdminLayout
      activePage={activePage}
      onAddProduct={handleQuickAddProduct}
      onLogout={handleLogout}
      onNavigate={setActivePage}
      user={auth.user}
    >
      {page}
    </AdminLayout>
  )
}
