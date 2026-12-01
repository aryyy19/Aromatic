import { useState } from 'react'
import AdminLayout from './AdminLayout'
import AdminOverview from './pages/AdminOverview'
import CategoryManagement from './pages/CategoryManagement'
import OrderManagement from './pages/OrderManagement'
import ProductManagement from './pages/ProductManagement'

export default function AdminApp({ auth, onNavigate }) {
  const [activePage, setActivePage] = useState('overview')

  async function handleLogout() {
    await auth.logout()
    onNavigate('/login')
  }

  let page
  if (activePage === 'products') {
    page = <ProductManagement token={auth.token} />
  } else if (activePage === 'categories') {
    page = <CategoryManagement token={auth.token} />
  } else if (activePage === 'orders') {
    page = <OrderManagement token={auth.token} />
  } else {
    page = <AdminOverview onNavigate={setActivePage} token={auth.token} />
  }

  return (
    <AdminLayout
      activePage={activePage}
      onLogout={handleLogout}
      onNavigate={setActivePage}
      user={auth.user}
    >
      {page}
    </AdminLayout>
  )
}
