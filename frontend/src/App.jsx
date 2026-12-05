import { Navigate, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import AdminLayout from './layouts/admin/AdminLayout'
import MainLayout from './layouts/user/MainLayout'
import AdminOverview from './pages/admin/AdminOverview'
import CategoryManagement from './pages/admin/CategoryManagement'
import OrderManagement from './pages/admin/OrderManagement'
import ProductGalleryPage from './pages/admin/ProductGalleryPage'
import ProductManagement from './pages/admin/ProductManagement'
import CheckoutPage from './pages/user/CheckoutPage'
import ComparePage from './pages/user/ComparePage'
import HomePage from './pages/user/HomePage'
import LoginPage from './pages/user/LoginPage'
import ProductDetailPage from './pages/user/ProductDetailPage'
import ProfilePage from './pages/user/ProfilePage'
import { useAuth } from './utils/AuthContext'

// Proteksi route khusus administrator sesuai role backend
function AdminRoute() {
  const { isAuthenticated, isCheckingAuth, user } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  if (isCheckingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#fcf8f2] text-sm text-[#675a4e]">
        Memeriksa sesi…
      </div>
    )
  }

  if (!isAuthenticated) {
    const redirectTarget = `${location.pathname}${location.search}`
    return (
      <Navigate
        replace
        to={`/login?redirect=${encodeURIComponent(redirectTarget)}`}
      />
    )
  }

  if (user?.role !== 'admin') {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#fcf8f2] px-5 text-center">
        <h1 className="font-serif text-3xl font-normal text-[#2c241e]">
          Akses admin diperlukan
        </h1>
        <p className="mt-3 max-w-md text-sm leading-6 text-[#675a4e]">
          Akun ini tidak memiliki izin untuk membuka dashboard admin.
        </p>
        <button
          className="mt-6 min-h-11 rounded-lg bg-[#8b4926] px-5 text-sm font-medium text-white transition-colors hover:bg-[#713a20]"
          onClick={() => navigate('/')}
          type="button"
        >
          Kembali ke toko
        </button>
      </main>
    )
  }

  return <Outlet />
}

export default function App() {
  return (
    <Routes>
      {/* Autentikasi */}
      <Route path="/login" element={<LoginPage initialMode="login" key="login" />} />
      <Route path="/register" element={<LoginPage initialMode="register" key="register" />} />

      {/* Nested Routes Khusus Admin */}
      <Route path="/admin" element={<AdminRoute />}>
        <Route element={<AdminLayout />}>
          <Route index element={<AdminOverview />} />
          <Route path="dashboard" element={<AdminOverview />} />
          <Route path="products" element={<ProductManagement />} />
          <Route path="gallery" element={<ProductGalleryPage />} />
          <Route path="categories" element={<CategoryManagement />} />
          <Route path="orders" element={<OrderManagement />} />
        </Route>
      </Route>

      {/* Nested Routes User / Storefront */}
      <Route path="/" element={<MainLayout />}>
        <Route index element={<HomePage />} />
        <Route path="product/:identifier" element={<ProductDetailPage />} />
        <Route path="compare" element={<ComparePage />} />
        <Route path="checkout" element={<CheckoutPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="dashboard" element={<ProfilePage />} />
      </Route>

      {/* Fallback rute tidak dikenal */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
