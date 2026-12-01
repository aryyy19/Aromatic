import { useState } from 'react'
import Icon from '../components/Icon'

export default function AdminLogin({ error, onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')
    setIsSubmitting(true)

    try {
      await onLogin(email, password)
    } catch (loginError) {
      setFormError(loginError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="grid min-h-screen bg-[#f7f4ef] lg:grid-cols-[1.05fr_0.95fr]">
      <section className="hidden flex-col justify-between bg-[#f1e2d6] p-12 text-[#332820] lg:flex">
        <a className="w-fit font-serif text-2xl tracking-[0.04em]" href="/">
          FARFUME
        </a>
        <div className="max-w-lg pb-8">
          <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fffaf5] text-[#8b4926]">
            <Icon name="bottle" size={26} />
          </div>
          <h1 className="font-serif text-5xl font-normal leading-tight">
            Ruang kerja Farfume
          </h1>
          <p className="mt-4 max-w-md text-base leading-7 text-[#67574c]">
            Kelola parfum, kategori, dan pesanan dari satu tempat.
          </p>
        </div>
        <span className="text-sm text-[#81766c]">Panel pengelolaan Farfume</span>
      </section>

      <section className="flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-[420px]">
          <a
            className="mb-12 inline-flex items-center gap-2 font-serif text-lg tracking-[0.04em] text-[#332820] lg:hidden"
            href="/"
          >
            FARFUME
          </a>
          <p className="mb-2 text-sm text-[#8b4926]">Area admin</p>
          <h2 className="font-serif text-3xl font-normal text-[#2c241e]">
            Masuk ke panel
          </h2>
          <p className="mt-3 text-sm leading-6 text-[#675a4e]">
            Gunakan akun dengan hak akses admin.
          </p>

          {(error || formError) && (
            <div
              className="mt-6 rounded-xl border border-[#e5b7ad] bg-[#fff4f1] px-4 py-3 text-sm leading-6 text-[#8b3429]"
              role="alert"
            >
              {formError || error}
            </div>
          )}

          <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
            <label className="block text-sm font-medium text-[#40372f]">
              Email
              <input
                autoComplete="username"
                className="mt-2 min-h-12 w-full rounded-xl border border-[#ded5ca] bg-white px-4 text-sm outline-none transition-colors focus:border-[#a45a32]"
                onChange={(event) => setEmail(event.target.value)}
                required
                type="email"
                value={email}
              />
            </label>
            <label className="block text-sm font-medium text-[#40372f]">
              Kata sandi
              <input
                autoComplete="current-password"
                className="mt-2 min-h-12 w-full rounded-xl border border-[#ded5ca] bg-white px-4 text-sm outline-none transition-colors focus:border-[#a45a32]"
                onChange={(event) => setPassword(event.target.value)}
                required
                type="password"
                value={password}
              />
            </label>
            <button
              className="flex min-h-12 w-full items-center justify-center rounded-xl bg-[#8b4926] px-5 text-sm font-medium text-white transition-colors hover:bg-[#713a20] disabled:opacity-60"
              disabled={isSubmitting}
              type="submit"
            >
              {isSubmitting ? 'Memeriksa akun…' : 'Masuk'}
            </button>
          </form>

          <a
            className="mt-6 inline-flex min-h-10 items-center text-sm text-[#675a4e] transition-colors hover:text-[#8b4926]"
            href="/"
          >
            Kembali ke toko
          </a>
        </div>
      </section>
    </main>
  )
}
