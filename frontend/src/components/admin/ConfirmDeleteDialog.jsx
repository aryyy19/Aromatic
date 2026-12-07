import { useEffect, useRef, useState } from 'react'
import { secondaryButtonClass } from './AdminShared'

export default function ConfirmDeleteDialog({ label, name, error, onConfirm, onCancel }) {
  const dialogRef = useRef(null)
  const cancelRef = useRef(null)
  const busyRef = useRef(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    dialogRef.current?.showModal()
    cancelRef.current?.focus()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previousOverflow }
  }, [])

  async function confirm() {
    if (busyRef.current) return
    busyRef.current = true
    setBusy(true)
    try {
      const result = await onConfirm()
      if (result !== false) onCancel()
    } finally { busyRef.current = false; setBusy(false) }
  }

  return (
    <dialog ref={dialogRef} role="alertdialog" aria-labelledby="delete-dialog-title" aria-describedby="delete-dialog-description" onCancel={(event) => { event.preventDefault(); if (!busyRef.current) onCancel() }} className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%_-_2rem)] max-w-md overflow-y-auto rounded-2xl border border-[#e9e4ee] bg-white p-5 text-ink shadow-xl backdrop:bg-black/40 sm:p-6">
      <h2 id="delete-dialog-title" className="text-lg font-semibold">Hapus {label}?</h2>
      <p id="delete-dialog-description" className="mt-3 wrap-break-word text-sm leading-7 text-ink-muted">Anda akan menghapus <strong className="font-semibold text-ink">{name}</strong>. Pastikan pilihan Anda sudah benar.</p>
      {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <div className="mt-6 flex justify-end gap-3">
        <button ref={cancelRef} type="button" disabled={busy} onClick={onCancel} className={secondaryButtonClass}>Batal</button>
        <button type="button" disabled={busy} onClick={confirm} className="min-h-10 rounded-lg bg-[#b42c47] px-4 text-sm font-semibold text-white hover:bg-[#94223a] disabled:opacity-50">{busy ? 'Menghapus...' : 'Ya, hapus'}</button>
      </div>
    </dialog>
  )
}
