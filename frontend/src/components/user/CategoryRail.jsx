import { useEffect, useRef, useState } from 'react'
import Icon from '../shared/Icon'
import { useCategories } from '../../utils/CategoryContext'

export default function CategoryRail({
  categoryId,
  onSelectCategory,
}) {
  // Ambil daftar kategori dinamis dari CategoryContext
  const { categories, isCategoriesLoading } = useCategories()
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef(null)

  const selectedCategory = categories.find(
    (category) => String(category.id) === String(categoryId),
  )

  // Tutup dropdown saat pengguna menekan area di luar menu atau tombol Escape
  useEffect(() => {
    if (!isOpen) return undefined

    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('touchstart', handleClickOutside)
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('touchstart', handleClickOutside)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  // Pilih kategori dan tutup dropdown
  function handleSelect(nextCategoryId) {
    onSelectCategory(nextCategoryId)
    setIsOpen(false)
  }

  return (
    <section aria-labelledby="categories-heading" className="mt-6 sm:mt-8" id="categories">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2
          className="text-sm font-extrabold tracking-wider text-[#181322] uppercase sm:text-base"
          id="categories-heading"
        >
          Kategori
        </h2>

        {/* Dropdown menu kategori vertikal */}
        <div className="relative" ref={dropdownRef}>
          <button
            aria-expanded={isOpen}
            aria-haspopup="listbox"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-[#dfd2ef] bg-[#faf7fd] px-4 text-xs font-bold text-[#181322] transition-colors hover:border-[#633e9e] hover:bg-[#f3edf9] sm:text-sm"
            onClick={() => setIsOpen((prev) => !prev)}
            type="button"
          >
            <Icon name="filter" size={15} />
            <span>
              {selectedCategory ? selectedCategory.name : 'Semua Kategori'}
            </span>
            <span
              className={`text-[#633e9e] transition-transform ${
                isOpen ? 'rotate-90' : ''
              }`}
            >
              <Icon name="chevronRight" size={15} />
            </span>
          </button>

          {isOpen && (
            <ul
              aria-label="Pilih kategori parfum"
              className="absolute right-0 z-20 mt-2 max-h-64 w-56 overflow-y-auto rounded-2xl border border-[#eae2f3] bg-white p-1.5 shadow-[0_12px_28px_rgba(24,19,34,0.12)]"
              role="listbox"
            >
              <li>
                <button
                  aria-selected={!categoryId}
                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition-colors sm:text-sm ${
                    !categoryId
                      ? 'bg-[#f3edf9] text-[#633e9e]'
                      : 'text-[#181322] hover:bg-[#faf7fd]'
                  }`}
                  onClick={() => handleSelect('')}
                  role="option"
                  type="button"
                >
                  <span>Semua Kategori</span>
                  {!categoryId && <Icon name="check" size={14} />}
                </button>
              </li>

              {isCategoriesLoading ? (
                <li className="px-3.5 py-2.5 text-xs text-[#6e677a]">
                  Memuat kategori…
                </li>
              ) : (
                categories.map((category) => {
                  const isActive = String(categoryId) === String(category.id)
                  return (
                    <li key={category.id}>
                      <button
                        aria-selected={isActive}
                        className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition-colors sm:text-sm ${
                          isActive
                            ? 'bg-[#f3edf9] text-[#633e9e]'
                            : 'text-[#181322] hover:bg-[#faf7fd]'
                        }`}
                        onClick={() => handleSelect(String(category.id))}
                        role="option"
                        type="button"
                      >
                        <span className="truncate">{category.name}</span>
                        {isActive && <Icon name="check" size={14} />}
                      </button>
                    </li>
                  )
                })
              )}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}
