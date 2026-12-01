import { useState } from 'react'
import Icon from './Icon'

const genders = [
  { label: 'Semua', value: '' },
  { label: 'Wanita', value: 'female' },
  { label: 'Pria', value: 'male' },
  { label: 'Unisex', value: 'unisex' },
]

export default function SearchToolbar({
  gender,
  onGenderChange,
  onSearchChange,
  searchValue,
}) {
  const [isFilterOpen, setIsFilterOpen] = useState(false)

  return (
    <div className="relative my-6 flex items-center gap-3 sm:my-8 sm:gap-4">
      <label className="flex h-12 flex-1 items-center gap-3 rounded-full border border-[#eee4da] bg-[#fffdf9] px-4 text-[#655a50] shadow-sm focus-within:border-[#c8916d]">
        <Icon name="search" size={18} />
        <span className="sr-only">Cari parfum</span>
        <input
          className="w-full min-w-0 bg-transparent text-sm text-[#332820] outline-none placeholder:text-[#8b8178]"
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Cari parfum atau brand"
          type="search"
          value={searchValue}
        />
        {searchValue && (
          <button
            aria-label="Hapus pencarian"
            className="flex cursor-pointer border-0 bg-transparent text-[#5e554a] hover:text-[#1f1b16]"
            onClick={() => onSearchChange('')}
            type="button"
          >
            <Icon name="close" size={16} />
          </button>
        )}
      </label>
      <button
        aria-expanded={isFilterOpen}
        aria-label="Filter parfum"
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border transition-colors ${
          isFilterOpen
            ? 'border-[#8b4926] bg-[#8b4926] text-white'
            : 'border-[#eee4da] bg-[#fffdf9] text-[#655a50] hover:bg-[#f4e3d7]'
        }`}
        onClick={() => setIsFilterOpen((isOpen) => !isOpen)}
        type="button"
      >
        <Icon name="filter" size={19} />
      </button>
      {isFilterOpen && (
        <div
          aria-label="Filter target pengguna"
          className="absolute right-0 top-14 z-20 flex w-48 flex-col gap-1 rounded-xl border border-[#eee4da] bg-[#fffdf9] p-2 shadow-[0_8px_24px_rgba(31,27,22,0.08)]"
          role="group"
        >
          {genders.map((option) => (
            <button
              aria-pressed={gender === option.value}
              className={`rounded-md px-3 py-2 text-left text-sm ${
                gender === option.value
                  ? 'bg-[#f4e3d7] text-[#713a20]'
                  : 'text-[#5e554a] hover:bg-[#f4e3d7]'
              }`}
              key={option.label}
              onClick={() => onGenderChange(option.value)}
              type="button"
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
