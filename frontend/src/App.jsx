import { Navigate, Route, Routes } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import AdminLayout from './layouts/AdminLayout'
import ProtectedRoute from './components/shared/ProtectedRoute'
import HomePage from './pages/frontpages/HomePage'
import CatalogPage from './pages/frontpages/CatalogPage'
import CartPage from './pages/frontpages/CartPage'
import ChatbotPage from './pages/frontpages/ChatbotPage'
import CheckoutPage from './pages/frontpages/CheckoutPage'
import ProductDetailPage from './pages/frontpages/ProductDetailPage'
import ProfilePage from './pages/frontpages/ProfilePage'
import WishlistPage from './pages/frontpages/WishlistPage'
import LoginPage from './pages/frontpages/LoginPage'
import AdminOverview from './pages/adminpages/AdminOverview'
import ProductManagement from './pages/adminpages/ProductManagement'
import ProductFormPage from './pages/adminpages/ProductFormPage'
import OrderManagement from './pages/adminpages/OrderManagement'
import CategoryManagement from './pages/adminpages/CategoryManagement'

 
// Kelompokkan halaman publik, pelanggan, dan admin beserta layout dan hak aksesnya.
export default function App() {
  return (
    <Routes>
      <Route path="login" element={<LoginPage key="login" />} />
      <Route path="register" element={<LoginPage key="register" initialMode="register" />} />
      <Route element={<MainLayout />}>
        <Route index element={<HomePage />} />
        <Route path="catalog" element={<CatalogPage />} />
        <Route path="product/:identifier" element={<ProductDetailPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="dashboard" element={<ProfilePage />} />
        <Route path="wishlist" element={<WishlistPage />} />
        <Route element={<ProtectedRoute role="customer" />}>
          <Route path="cart" element={<CartPage />} />
          <Route path="checkout" element={<CheckoutPage />} />
          <Route path="chatbot" element={<ChatbotPage key="chat" />} />
          <Route path="compare" element={<ChatbotPage key="compare" initialCompare />} />
        </Route>
      </Route>
      <Route element={<ProtectedRoute role="admin" />}>
        <Route path="admin" element={<AdminLayout />}>
          <Route index element={<AdminOverview />} />
          <Route path="products" element={<ProductManagement />} />
          <Route path="gallery" element={<Navigate to="/admin/products" replace />} />
          <Route path="products/new" element={<ProductFormPage key="new" />} />
          <Route path="products/:id/edit" element={<ProductFormPage key="edit" />} />
          <Route path="categories" element={<CategoryManagement />} />
          <Route path="orders" element={<OrderManagement />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
