import { useContext, useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { AuthContext } from '../../utils/AuthContext'

const inputClass = 'mt-2 h-11 w-full rounded-lg border border-[#e9e4ee] px-3 text-sm text-[#181322] outline-none focus:border-[#633e9e] disabled:bg-[#faf8fc]'

function AccountEditor({ kind, onClose, auth }) {
  const isName = kind === 'name'
  const dialogRef = useRef(null)
  const submittingRef = useRef(false)
  const [name, setName] = useState(auth.user?.name || '')
  const [passwords, setPasswords] = useState({ current_password: '', password: '', password_confirmation: '' })
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    dialogRef.current?.showModal()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previousOverflow }
  }, [])

  async function save(event) {
    event.preventDefault()
    if (submittingRef.current) return
    setErrors({})
    if (isName && (!name.trim() || name.trim().length > 255)) {
      toast.error('Nama pengguna wajib diisi, maksimal 255 karakter.')
      return
    }
    if (!isName) {
      if (!passwords.current_password) { toast.error('Masukkan password saat ini.'); return }
      if (passwords.password.length < 8 || passwords.password.length > 72) { toast.error('Password baru harus terdiri dari 8–72 karakter.'); return }
      if (passwords.password !== passwords.password_confirmation) { toast.error('Konfirmasi password baru tidak sama.'); return }
      if (passwords.password === passwords.current_password) { toast.error('Gunakan password baru yang berbeda.'); return }
    }
    submittingRef.current = true
    setSaving(true)
    try {
      if (isName) await auth.updateProfile(name.trim())
      else await auth.updatePassword(passwords)
      toast.success(isName ? 'Nama pengguna berhasil diperbarui.' : 'Password berhasil diperbarui.')
      onClose()
    } catch (error) {
      setErrors(error.fieldErrors || {})
      toast.error(error.message || 'Perubahan belum berhasil disimpan.')
    } finally { submittingRef.current = false; setSaving(false) }
  }

  return (
    <dialog ref={dialogRef} aria-labelledby="account-editor-title" onCancel={(event) => { event.preventDefault(); if (!submittingRef.current) onClose() }} className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%_-_2rem)] max-w-md overflow-y-auto rounded-2xl border border-[#e9e4ee] bg-white p-5 text-[#181322] shadow-xl backdrop:bg-black/40 sm:p-6">
      <h2 id="account-editor-title" className="text-lg font-semibold">{isName ? 'Edit nama pengguna' : 'Ubah password'}</h2>
      <p className="mt-2 text-sm leading-6 text-[#6e677a]">{isName ? 'Nama ini tampil di profil dan pesanan. Login tetap menggunakan email.' : 'Masukkan password saat ini, lalu buat password baru minimal 8 karakter.'}</p>
      <form noValidate onSubmit={save} className="mt-5 space-y-4">
        <fieldset disabled={saving} className="space-y-4">
          {isName ? <label className="block text-sm text-[#6e677a]">Nama pengguna
            <input name="name" autoComplete="name" required maxLength={255} value={name} onChange={(event) => setName(event.target.value)} className={inputClass} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'account-name-error' : undefined} />
            {errors.name && <span id="account-name-error" className="mt-1 block text-xs text-red-700">{errors.name.join(' ')}</span>}
          </label> : [
            { key: 'current_password', label: 'Password saat ini', complete: 'current-password' },
            { key: 'password', label: 'Password baru', complete: 'new-password' },
            { key: 'password_confirmation', label: 'Konfirmasi password baru', complete: 'new-password' },
          ].map((field) => <label key={field.key} className="block text-sm text-[#6e677a]">{field.label}
            <input name={field.key} type="password" autoComplete={field.complete} required maxLength={field.key === 'current_password' ? undefined : 72} value={passwords[field.key]} onChange={(event) => setPasswords((current) => ({ ...current, [field.key]: event.target.value }))} className={inputClass} aria-invalid={Boolean(errors[field.key])} aria-describedby={errors[field.key] ? 'account-' + field.key + '-error' : undefined} />
            {errors[field.key] && <span id={'account-' + field.key + '-error'} className="mt-1 block text-xs text-red-700">{errors[field.key].join(' ')}</span>}
          </label>)}
        </fieldset>
        <div className="flex justify-end gap-3 border-t border-[#e9e4ee] pt-4">
          <button type="button" disabled={saving} onClick={onClose} className="rounded-lg border border-[#e9e4ee] px-4 py-2 text-sm text-[#6e677a] disabled:opacity-50">Batal</button>
          <button type="submit" disabled={saving} className="rounded-lg bg-[#633e9e] px-4 py-2 text-sm font-semibold text-white hover:bg-[#4e2d83] disabled:opacity-50">{saving ? 'Menyimpan...' : 'Simpan'}</button>
        </div>
      </form>
    </dialog>
  )
}

export default function AccountSettings() {
  const auth = useContext(AuthContext)
  const [editor, setEditor] = useState(null)
  return (
    <div className="flex flex-wrap gap-3">
      <button type="button" onClick={() => setEditor('name')} className="rounded-lg border border-[#e9e4ee] bg-white px-4 py-2 text-sm text-[#633e9e] hover:bg-[#faf7fd]">Edit nama</button>
      <button type="button" onClick={() => setEditor('password')} className="rounded-lg border border-[#e9e4ee] bg-white px-4 py-2 text-sm text-[#6e677a] hover:bg-[#faf7fd]">Ubah password</button>
      {editor && <AccountEditor key={editor} kind={editor} auth={auth} onClose={() => setEditor(null)} />}
    </div>
  )
}
