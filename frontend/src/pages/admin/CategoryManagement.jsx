import { useState } from 'react'
import toast from 'react-hot-toast'
import { getApiErrorMessage } from '../../utils/apiClient'
import { useCategories } from '../../utils/CategoryContext'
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
  const {
    adminCategories: categories,
    adminCategoriesError,
    addCategory,
    deleteCategory,
    isAdminCategoriesError,
    isAdminCategoriesLoading: isLoading,
    refetchAdminCategories,
    updateCategory,
  } = useCategories()

  const [categoryName, setCategoryName] = useState('')
  const [categoryToEdit, setCategoryToEdit] = useState(null)
  const [errors, setErrors] = useState({})
  const [isSaving, setIsSaving] = useState(false)

  const loadError = isAdminCategoriesError
    ? getApiErrorMessage(adminCategoriesError, 'Gagal memuat daftar kategori.')
    : ''

  async function handleSubmit(event) {
    event.preventDefault()
    setIsSaving(true)
    setErrors({})

    try {
      if (categoryToEdit) {
        await updateCategory(categoryToEdit.id, categoryName.trim())
        toast.success('Kategori berhasil diperbarui.')
      } else {
        await addCategory(categoryName.trim())
        toast.success('Kategori berhasil ditambahkan.')
      }
      setCategoryName('')
      setCategoryToEdit(null)
    } catch (saveError) {
      if (saveError?.response?.status === 422) {
        setErrors(saveError.response.data.errors || {})
        toast.error('Periksa kembali nama kategori yang dimasukkan.')
      } else {
        toast.error(getApiErrorMessage(saveError, 'Gagal menyimpan kategori.'))
      }
    } finally {
      setIsSaving(false)
    }
  }

  async function handleDelete(category) {
    if (!window.confirm(`Hapus kategori "${category.name}"?`)) return

    try {
      await deleteCategory.mutateAsync(category.id)
      toast.success('Kategori berhasil dihapus.')
    } catch (deleteError) {
      toast.error(getApiErrorMessage(deleteError, 'Gagal menghapus kategori.'))
    }
  }

  return (
    <>
      <PageHeading
        description="Kategori digunakan untuk mengelompokkan produk di katalog."
        title="Kategori"
      />

      {loadError && (
        <div className="mb-4">
          <AlertMessage onRetry={() => refetchAdminCategories()}>
            {loadError}
          </AlertMessage>
        </div>
      )}

      <section className="mb-5 rounded-xl border border-[#eae2f3] bg-white p-5">
        <h2 className="m-0 text-base font-medium text-[#181322]">
          {categoryToEdit ? 'Ubah kategori' : 'Tambah kategori'}
        </h2>
        <form
          className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start"
          onSubmit={handleSubmit}
        >
          <div className="flex-1">
            <input
              className={`${inputClass} ${errors.name ? 'border-[#d64560]' : ''}`}
              maxLength={100}
              onChange={(event) => setCategoryName(event.target.value)}
              placeholder="Nama kategori"
              required
              value={categoryName}
            />
            {errors.name?.[0] && (
              <p className="mb-0 mt-1.5 text-xs font-medium text-[#b42c47]">
                {errors.name[0]}
              </p>
            )}
          </div>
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
                setErrors({})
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
                      setErrors({})
                    }}
                    type="button"
                  >
                    Ubah
                  </button>
                  <button
                    className="min-h-10 rounded-lg px-3 text-sm text-[#b42c47] transition-colors hover:bg-[#fdf2f4] disabled:opacity-50"
                    disabled={deleteCategory.isPending}
                    onClick={() => handleDelete(category)}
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
    </>
  )
}
