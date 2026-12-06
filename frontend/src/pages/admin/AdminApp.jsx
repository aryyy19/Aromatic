import { useState } from 'react'
import AdminLayout from '../../layouts/admin/AdminLayout'
import AdminOverview from './AdminOverview'
import CategoryManagement from './CategoryManagement'
import OrderManagement from './OrderManagement'
import ProductFormPage from './ProductFormPage'
import ProductGalleryPage from './ProductGalleryPage'
import ProductManagement from './ProductManagement'
import useDocumentSeo from '../../utils/useDocumentSeo'

const ADMIN_TITLES = {
  overview: 'Statistik Penjualan',
  products: 'Kelola Produk',
  'product-new': 'Tambah Produk Baru',
  'product-edit': 'Edit Produk',
  gallery: 'Galeri Produk',
  categories: 'Kategori',
  orders: 'Pesanan',
}

// Fungsi resolveAdminRoute menangani satu langkah pada fitur terkait.
function resolveAdminRoute(pathname = '/admin') {
  if (pathname === '/admin/products/new') {
    return { view: 'product-new', navId: 'products', productId: null }
  }

  const editMatch = pathname.match(/^\/admin\/products\/(\d+)\/edit$/)
  if (editMatch) {
    return {
      view: 'product-edit',
      navId: 'products',
      productId: editMatch[1],
    }
  }

  if (pathname === '/admin/products') {
    return { view: 'products', navId: 'products', productId: null }
  }
  if (pathname === '/admin/gallery') {
    return { view: 'gallery', navId: 'gallery', productId: null }
  }
  if (pathname === '/admin/categories') {
    return { view: 'categories', navId: 'categories', productId: null }
  }
  if (pathname === '/admin/orders') {
    return { view: 'orders', navId: 'orders', productId: null }
  }

  return { view: 'overview', navId: 'overview', productId: null }
}

const SECTION_PATHS = {
  overview: '/admin',
  products: '/admin/products',
  gallery: '/admin/gallery',
  categories: '/admin/categories',
  orders: '/admin/orders',
}

export default function AdminApp({ auth, onNavigate, pathname = '/admin' }) {
  const [editingProduct, setEditingProduct] = useState(null)
  const [returnSection, setReturnSection] = useState('products')
  const [flashNotice, setFlashNotice] = useState('')

  const route = resolveAdminRoute(pathname)

  useDocumentSeo({
    title: `${ADMIN_TITLES[route.view] || 'Dashboard'} — Admin Aromatic`,
    description:
      'Panel admin Aromatic untuk mengelola produk, galeri, kategori, pesanan, dan statistik penjualan.',
  })

  // Fungsi handleLogout menangani satu langkah pada fitur terkait.
async function handleLogout() {
    await auth.logout()
    onNavigate('/login')
  }

  // Fungsi handleNavigateSection menangani satu langkah pada fitur terkait.
function handleNavigateSection(sectionId) {
    setFlashNotice('')
    onNavigate(SECTION_PATHS[sectionId] || '/admin')
  }

  // Fungsi handleAddProduct menangani satu langkah pada fitur terkait.
function handleAddProduct(fromSection = 'products') {
    setFlashNotice('')
    setEditingProduct(null)
    setReturnSection(fromSection)
    onNavigate('/admin/products/new')
  }

  // Fungsi handleEditProduct menangani satu langkah pada fitur terkait.
function handleEditProduct(product, fromSection = 'products') {
    setFlashNotice('')
    setEditingProduct(product)
    setReturnSection(fromSection)
    onNavigate(`/admin/products/${product.id}/edit`)
  }

  // Fungsi handleFormCancel menangani satu langkah pada fitur terkait.
function handleFormCancel() {
    onNavigate(SECTION_PATHS[returnSection] || '/admin/products')
  }

  // Fungsi handleFormSaved menangani satu langkah pada fitur terkait.
function handleFormSaved(_, message) {
    setEditingProduct(null)
    setFlashNotice(message)
    onNavigate(SECTION_PATHS[returnSection] || '/admin/products')
  }

  let page
  if (route.view === 'product-new') {
    page = (
      <ProductFormPage
        key="new-product"
        onCancel={handleFormCancel}
        onSaved={handleFormSaved}
        token={auth.token}
      />
    )
  } else if (route.view === 'product-edit') {
    page = (
      <ProductFormPage
        initialProduct={
          editingProduct && String(editingProduct.id) === String(route.productId)
            ? editingProduct
            : null
        }
        key={`edit-${route.productId}`}
        onCancel={handleFormCancel}
        onSaved={handleFormSaved}
        productId={route.productId}
        token={auth.token}
      />
    )
  } else if (route.view === 'products') {
    page = (
      <ProductManagement
        initialNotice={flashNotice}
        onAddProduct={() => handleAddProduct('products')}
        onEditProduct={(product) => handleEditProduct(product, 'products')}
        token={auth.token}
      />
    )
  } else if (route.view === 'gallery') {
    page = (
      <ProductGalleryPage
        initialNotice={flashNotice}
        onAddProduct={() => handleAddProduct('gallery')}
        onEditProduct={(product) => handleEditProduct(product, 'gallery')}
        token={auth.token}
      />
    )
  } else if (route.view === 'categories') {
    page = <CategoryManagement token={auth.token} />
  } else if (route.view === 'orders') {
    page = <OrderManagement token={auth.token} />
  } else {
    page = (
      <AdminOverview
        onAddProduct={() => handleAddProduct('products')}
        onNavigate={handleNavigateSection}
        token={auth.token}
      />
    )
  }

  return (
    <AdminLayout
      activePage={route.navId}
      onAddProduct={() => handleAddProduct(route.navId === 'gallery' ? 'gallery' : 'products')}
      onLogout={handleLogout}
      onNavigate={handleNavigateSection}
      user={auth.user}
    >
      {page}
    </AdminLayout>
  )
}
