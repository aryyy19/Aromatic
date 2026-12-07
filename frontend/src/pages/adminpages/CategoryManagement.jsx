import { useAuth } from '../../utils/AuthContext'
import { useCallback, useEffect, useState } from 'react'
import { useCategories } from '../../utils/CategoryContext'
import ConfirmDeleteDialog from '../../components/admin/ConfirmDeleteDialog'
import {
  AlertMessage,
  EmptyState,
  inputClass,
  LoadingState,
  PageHeading,
  primaryButtonClass,
  secondaryButtonClass,
} from '../../components/admin/AdminShared'

export default function CategoryManagement() {
  const { token } = useAuth()
  const categoryApi = useCategories()
  const loadCategories = useCallback((signal) => categoryApi.loadAdminCategories(token, signal), [categoryApi, token])
  const [categories, setCategories] = useState([])
  const [categoryName, setCategoryName] = useState('')
  const [categoryToEdit, setCategoryToEdit] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    loadCategories(controller.signal)
      .then((response) => { if (!controller.signal.aborted) setCategories(response.data) })
      .catch((requestError) => {
        if (!controller.signal.aborted && requestError.name !== 'CanceledError' && requestError.name !== 'AbortError') setError(requestError.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })

    return () => controller.abort()
  }, [loadCategories, reloadKey])

  // Fungsi handleSubmit menangani satu langkah pada fitur terkait.
async function handleSubmit(event) {
    event.preventDefault()
    setIsSaving(true)
    setError('')
    setNotice('')

    try {
      await categoryApi.saveCategory({ token, name: categoryName.trim(), categoryId: categoryToEdit?.id })
      setNotice(categoryToEdit ? 'Kategori berhasil diperbarui.' : 'Kategori berhasil ditambahkan.')
      setCategoryName('')
      setCategoryToEdit(null)
      setIsLoading(true)
      setReloadKey((key) => key + 1)
    } catch (saveError) {
      setError(saveError.message)
    } finally {
      setIsSaving(false)
    }
  }

  // Fungsi handleDelete menangani satu langkah pada fitur terkait.
async function handleDelete(category) {

    setError('')
    setNotice('')
    try {
      await categoryApi.deleteCategory({ token, categoryId: category.id })
      setNotice('Kategori berhasil dihapus.')
      if (categoryToEdit?.id === category.id) { setCategoryToEdit(null); setCategoryName('') }
      setIsLoading(true)
      setReloadKey((key) => key + 1)
      return true
    } catch (deleteError) {
      setError(deleteError.message)
      return false
    }
  }

  return (
    <>
      <PageHeading
        description="Kategori digunakan untuk mengelompokkan produk di katalog."
        title="Kategori"
      />

      {error && (
        <div className="mb-4">
          <AlertMessage
            onRetry={() => {
              setIsLoading(true)
              setError('')
              setReloadKey((key) => key + 1)
            }}
          >
            {error}
          </AlertMessage>
        </div>
      )}
      {notice && (
        <div className="mb-4">
          <AlertMessage tone="success">{notice}</AlertMessage>
        </div>
      )}

      <section className="mb-5 rounded-xl border border-[#eae2f3] bg-white p-5">
        <h2 className="m-0 text-base font-medium text-[#181322]">
          {categoryToEdit ? 'Ubah kategori' : 'Tambah kategori'}
        </h2>
        <form
          className="mt-4 flex flex-col gap-3 sm:flex-row"
          onSubmit={handleSubmit}
        >
          <input
            className={inputClass}
            maxLength={100}
            onChange={(event) => setCategoryName(event.target.value)}
            placeholder="Nama kategori"
            required
            value={categoryName}
          />
          <button
            className={primaryButtonClass}
            disabled={isSaving}
            type="submit"
          >
            {isSaving ? 'Menyimpan…' : categoryToEdit ? 'Simpan perubahan' : 'Tambah'}
          </button>
          {categoryToEdit && (
            <button
              className={secondaryButtonClass}
              onClick={() => {
                setCategoryName('')
                setCategoryToEdit(null)
              }}
              type="button"
            >
              Batal
            </button>
          )}
        </form>
      </section>

      {isLoading ? (
        <LoadingState label="Memuat kategori…" />
      ) : categories.length ? (
        <section className="overflow-hidden rounded-xl border border-[#eae2f3] bg-white">
          <div className="border-b border-[#eae2f3] px-5 py-4">
            <h2 className="m-0 text-base font-medium text-[#181322]">
              Daftar kategori
            </h2>
          </div>
          <ul className="m-0 list-none divide-y divide-[#eae2f3] p-0">
            {categories.map((category) => (
              <li
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                key={category.id}
              >
                <span className="text-sm text-[#181322]">{category.name}</span>
                <div className="flex gap-2">
                  <button
                    className={secondaryButtonClass}
                    onClick={() => {
                      setCategoryToEdit(category)
                      setCategoryName(category.name)
                    }}
                    type="button"
                  >
                    Ubah
                  </button>
                  <button
                    className="min-h-10 rounded-lg px-3 text-sm text-[#b42c47] transition-colors hover:bg-[#fdf2f4]"
                    onClick={() => { setError(''); setDeleteTarget(category) }}
                    type="button"
                  >
                    Hapus
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <EmptyState>Belum ada kategori.</EmptyState>
      )}
      {deleteTarget && <ConfirmDeleteDialog label="kategori" name={deleteTarget.name} error={error} onConfirm={() => handleDelete(deleteTarget)} onCancel={() => setDeleteTarget(null)} />}
    </>
  )
}
