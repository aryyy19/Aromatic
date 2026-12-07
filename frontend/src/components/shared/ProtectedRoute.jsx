import { useEffect } from 'react'
import { Navigate, Outlet, useLocation, useNavigate, useOutletContext } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../../utils/AuthContext'

// Verifikasi sesi dan peran sebelum halaman yang dilindungi dapat dibuka.
export default function ProtectedRoute({ role }) {
  const auth = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const context = useOutletContext()
  const guest = !auth.isCheckingAuth && !auth.isAuthenticated
  useEffect(() => {
    if (guest && role === 'customer') toast.error('Silakan login terlebih dahulu.', { id: 'login-required' })
  }, [guest, role])
  if (auth.isCheckingAuth) return <p role="status" className="p-8 text-center">Memeriksa sesi...</p>
  if (guest) return <Navigate replace to={'/login?redirect=' + encodeURIComponent(location.pathname + location.search)} />
  if (role === 'admin' && auth.user.role !== 'admin') return (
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
  if (role === 'customer' && auth.user.role === 'admin') return (
    <main className="mx-auto max-w-lg space-y-4 p-8 text-center"><h1 className="text-xl font-semibold">Fitur khusus pelanggan</h1><p className="text-sm text-[#6e677a]">Gunakan akun pelanggan untuk belanja dan mengakses chatbot.</p><button type="button" onClick={() => navigate('/admin')} className="rounded-xl bg-[#181322] px-4 py-3 text-sm text-white">Kembali ke Panel Admin</button></main>
  )
  return <Outlet context={context} />
}
