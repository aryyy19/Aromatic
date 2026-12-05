import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import Icon from '../../components/shared/Icon'
import { getApiErrorMessage } from '../../utils/apiClient'
import { useAuth } from '../../utils/AuthContext'

const INPUT_CLASS =
  'mt-1.5 h-11 w-full rounded-xl border border-[#e3d9ef] bg-[#fcfbfe] px-3.5 text-sm text-[#181322] placeholder-[#9b92ab] outline-none transition-colors focus:border-[#633e9e] focus:bg-white'

function PasswordField({
  autoComplete,
  error,
  label,
  name,
  onChange,
  placeholder,
  value,
}) {
  const [isVisible, setIsVisible] = useState(false)

  return (
    <label className="block text-xs font-bold tracking-wide text-[#3d344c] uppercase">
      {label}
      <div className="relative">
        <input
          autoComplete={autoComplete}
          className={`${INPUT_CLASS} pr-11 ${error ? 'border-[#d64560]' : ''}`}
          name={name}
          onChange={onChange}
          placeholder={placeholder}
          required
          type={isVisible ? 'text' : 'password'}
          value={value}
        />
        <button
          aria-label={isVisible ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
          className="absolute right-2 top-[calc(50%+3px)] flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#7c7488] transition-colors hover:bg-[#f3edf9] hover:text-[#633e9e]"
          onClick={() => setIsVisible((prev) => !prev)}
          type="button"
        >
          <Icon name={isVisible ? 'eyeOff' : 'eye'} size={17} />
        </button>
      </div>
      {error && (
        <span className="mt-1 block text-xs font-medium normal-case text-[#c93b55]">
          {error}
        </span>
      )}
    </label>
  )
}

export default function LoginPage({ initialMode = 'login' }) {
  const auth = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [mode, setMode] = useState(
    initialMode === 'register' ? 'register' : 'login',
  )
  const [loginForm, setLoginForm] = useState({ email: '', password: '' })
  const [registerForm, setRegisterForm] = useState({
    name: '',
    email: '',
    password: '',
    passwordConfirmation: '',
  })
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  function switchMode(nextMode) {
    setMode(nextMode)
    setFieldErrors({})
    setFormError('')
    if (nextMode !== 'login') {
      setSuccessMessage('')
    }
  }

  function handleLoginChange(event) {
    const { name, value } = event.target
    setLoginForm((prev) => ({ ...prev, [name]: value }))
  }

  function handleRegisterChange(event) {
    const { name, value } = event.target
    setRegisterForm((prev) => ({ ...prev, [name]: value }))
  }

  async function handleLoginSubmit(event) {
    event.preventDefault()
    setFieldErrors({})
    setFormError('')
    setSuccessMessage('')
    setIsSubmitting(true)

    try {
      const loggedInUser = await auth.login({
        email: loginForm.email.trim(),
        password: loginForm.password,
      })

      toast.success(`Selamat datang kembali, ${loggedInUser?.name || 'Pengguna'}!`)

      const redirectTarget = searchParams.get('redirect')

      if (
        redirectTarget &&
        redirectTarget.startsWith('/') &&
        !redirectTarget.startsWith('//')
      ) {
        navigate(redirectTarget)
        return
      }

      if (loggedInUser?.role === 'admin') {
        navigate('/admin')
        return
      }

      navigate('/')
    } catch (error) {
      const errors422 = error?.response?.status === 422 ? error.response.data.errors || {} : {}
      const message = getApiErrorMessage(error, 'Gagal masuk ke akun.')
      setFieldErrors(errors422)
      setFormError(message)
      toast.error(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleRegisterSubmit(event) {
    event.preventDefault()
    setFieldErrors({})
    setFormError('')
    setSuccessMessage('')

    if (registerForm.password.length < 8) {
      setFieldErrors({ password: ['Kata sandi minimal 8 karakter.'] })
      setFormError('Kata sandi minimal 8 karakter.')
      return
    }

    if (registerForm.password !== registerForm.passwordConfirmation) {
      setFieldErrors({
        passwordConfirmation: ['Konfirmasi kata sandi tidak cocok.'],
      })
      setFormError('Konfirmasi kata sandi tidak cocok.')
      return
    }

    setIsSubmitting(true)

    try {
      await auth.register({
        name: registerForm.name.trim(),
        email: registerForm.email.trim(),
        password: registerForm.password,
      })

      setLoginForm({ email: registerForm.email.trim(), password: '' })
      setRegisterForm({
        name: '',
        email: '',
        password: '',
        passwordConfirmation: '',
      })
      setMode('login')
      const message =
        'Pendaftaran berhasil! Silakan masuk menggunakan email dan kata sandi Anda.'
      setSuccessMessage(message)
      toast.success('Pendaftaran berhasil!')
    } catch (error) {
      const errors422 = error?.response?.status === 422 ? error.response.data.errors || {} : {}
      const message = getApiErrorMessage(error, 'Gagal mendaftarkan akun.')
      setFieldErrors(errors422)
      setFormError(message)
      toast.error(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const isRegisterMode = mode === 'register'

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#faf8fd] px-4 py-8 text-[#181322] sm:px-6">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-[0_16px_48px_rgba(99,62,158,0.1)] sm:p-9">
        <div className="flex items-center justify-between gap-3">
          <button
            className="inline-flex items-center gap-2 rounded-full border border-[#eae2f3] px-3.5 py-1.5 text-xs font-bold text-[#6e677a] transition-colors hover:border-[#633e9e] hover:bg-[#faf7fd] hover:text-[#633e9e]"
            onClick={() => navigate('/')}
            type="button"
          >
            <Icon name="arrowLeft" size={14} />
            <span>Kembali ke Beranda</span>
          </button>

          <button
            className="text-sm font-extrabold tracking-tight"
            onClick={() => navigate('/')}
            type="button"
          >
            <span className="text-[#181322]">Aromatic</span>
          </button>
        </div>

        {/* Active Session Notice */}
        {auth.isAuthenticated && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e5d9f4] bg-[#f7f3fc] px-4 py-3 text-xs">
            <div>
              <p className="font-bold text-[#181322]">
                Sudah masuk sebagai {auth.user.name}
              </p>
              <p className="text-[#6e677a]">
                Peran: {auth.user.role === 'admin' ? 'Administrator' : 'Pelanggan'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {auth.user.role === 'admin' && (
                <button
                  className="rounded-full bg-[#6b43a8] px-3 py-1.5 font-bold text-white transition-colors hover:bg-[#57348f]"
                  onClick={() => navigate('/admin')}
                  type="button"
                >
                  Panel Admin
                </button>
              )}
              <button
                className="rounded-full border border-[#dcd0ee] bg-white px-3 py-1.5 font-bold text-[#181322] transition-colors hover:bg-[#f3edf9]"
                onClick={() => auth.logout()}
                type="button"
              >
                Keluar
              </button>
            </div>
          </div>
        )}

        <div className="mt-7">
          <p className="text-xs font-bold tracking-wider text-[#633e9e] uppercase">
            {isRegisterMode ? 'Buat Akun Baru' : 'Selamat Datang'}
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#181322]">
            {isRegisterMode ? 'Daftar Akun' : 'Masuk'}
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-[#6e677a]">
            {isRegisterMode
              ? 'Lengkapi data diri Anda untuk membuat akun baru.'
              : 'Masukkan email dan kata sandi akun Anda untuk melanjutkan.'}
          </p>
        </div>

        {successMessage && (
          <div
            className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[#bfe0c9] bg-[#f1faf4] px-4 py-3 text-xs leading-relaxed font-medium text-[#24663b]"
            role="status"
          >
            <Icon className="mt-0.5 shrink-0" name="check" size={16} />
            <span>{successMessage}</span>
          </div>
        )}

        {formError && (
          <div
            className="mt-5 rounded-2xl border border-[#f1c4cd] bg-[#fdf2f4] px-4 py-3 text-xs leading-relaxed font-medium text-[#b42c47]"
            role="alert"
          >
            {formError}
          </div>
        )}

        {isRegisterMode ? (
          <form className="mt-6 space-y-4" onSubmit={handleRegisterSubmit}>
            <label className="block text-xs font-bold tracking-wide text-[#3d344c] uppercase">
              Nama Lengkap
              <input
                autoComplete="name"
                className={`${INPUT_CLASS} ${fieldErrors.name ? 'border-[#d64560]' : ''}`}
                name="name"
                onChange={handleRegisterChange}
                placeholder="Masukkan nama lengkap"
                required
                type="text"
                value={registerForm.name}
              />
              {fieldErrors.name?.[0] && (
                <span className="mt-1 block text-xs font-medium normal-case text-[#c93b55]">
                  {fieldErrors.name[0]}
                </span>
              )}
            </label>

            <label className="block text-xs font-bold tracking-wide text-[#3d344c] uppercase">
              Email
              <input
                autoComplete="email"
                className={`${INPUT_CLASS} ${fieldErrors.email ? 'border-[#d64560]' : ''}`}
                name="email"
                onChange={handleRegisterChange}
                placeholder="nama@email.com"
                required
                type="email"
                value={registerForm.email}
              />
              {fieldErrors.email?.[0] && (
                <span className="mt-1 block text-xs font-medium normal-case text-[#c93b55]">
                  {fieldErrors.email[0]}
                </span>
              )}
            </label>

            <PasswordField
              autoComplete="new-password"
              error={fieldErrors.password?.[0]}
              label="Kata Sandi"
              name="password"
              onChange={handleRegisterChange}
              placeholder="Minimal 8 karakter"
              value={registerForm.password}
            />

            <PasswordField
              autoComplete="new-password"
              error={fieldErrors.passwordConfirmation?.[0]}
              label="Konfirmasi Kata Sandi"
              name="passwordConfirmation"
              onChange={handleRegisterChange}
              placeholder="Ulangi kata sandi"
              value={registerForm.passwordConfirmation}
            />

            <button
              className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#6b43a8] px-6 text-xs font-bold tracking-wider text-white uppercase shadow-[0_10px_24px_rgba(107,67,168,0.25)] transition-colors hover:bg-[#57348f] disabled:opacity-60"
              disabled={isSubmitting}
              type="submit"
            >
              <Icon name="user" size={16} />
              <span>{isSubmitting ? 'Mendaftarkan…' : 'Daftar'}</span>
            </button>

            <p className="pt-2 text-center text-xs text-[#6e677a]">
              Sudah punya akun?{' '}
              <button
                className="font-bold text-[#633e9e] hover:underline"
                onClick={() => switchMode('login')}
                type="button"
              >
                Masuk di sini
              </button>
            </p>
          </form>
        ) : (
          <form className="mt-6 space-y-4" onSubmit={handleLoginSubmit}>
            <label className="block text-xs font-bold tracking-wide text-[#3d344c] uppercase">
              Email
              <input
                autoComplete="email"
                className={`${INPUT_CLASS} ${fieldErrors.email ? 'border-[#d64560]' : ''}`}
                name="email"
                onChange={handleLoginChange}
                placeholder="Masukkan email Anda"
                required
                type="email"
                value={loginForm.email}
              />
              {fieldErrors.email?.[0] && (
                <span className="mt-1 block text-xs font-medium normal-case text-[#c93b55]">
                  {fieldErrors.email[0]}
                </span>
              )}
            </label>

            <PasswordField
              autoComplete="current-password"
              error={fieldErrors.password?.[0]}
              label="Kata Sandi"
              name="password"
              onChange={handleLoginChange}
              placeholder="Masukkan kata sandi"
              value={loginForm.password}
            />

            <button
              className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#6b43a8] px-6 text-xs font-bold tracking-wider text-white uppercase shadow-[0_10px_24px_rgba(107,67,168,0.25)] transition-colors hover:bg-[#57348f] disabled:opacity-60"
              disabled={isSubmitting}
              type="submit"
            >
              <Icon name="login" size={16} />
              <span>{isSubmitting ? 'Memeriksa Akun…' : 'Masuk'}</span>
            </button>

            <p className="pt-2 text-center text-xs text-[#6e677a]">
              Belum punya akun?{' '}
              <button
                className="font-bold text-[#633e9e] hover:underline"
                onClick={() => switchMode('register')}
                type="button"
              >
                Daftar
              </button>
            </p>
          </form>
        )}
      </div>
    </div>
  )
}
