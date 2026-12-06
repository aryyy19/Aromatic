import Icon from '../common/Icon'
import { DEFAULT_CATEGORIES } from '../../context/catalogData'

export default function SearchToolbar({
  apiCategories = [],
  categoryId,
  gender,
  onClear,
  onGenderChange,
  onCategoryChange,
  onSearchChange,
  searchValue,
}) {
  const hasFilters = Boolean(searchValue.trim() || gender || categoryId)

  return (
    <section aria-label="Cari dan filter parfum" className="space-y-3">
      <div className="flex items-center gap-2.5">
        <label className="flex h-11 flex-1 items-center gap-2.5 rounded-full border border-[#e9e1f2] bg-white px-4 text-[#6e677a] shadow-[0_2px_10px_rgba(24,19,34,0.03)] focus-within:border-[#633e9e]">
          <Icon name="search" size={17} />
          <span className="sr-only">Cari parfum</span>
          <input
            className="w-full min-w-0 bg-transparent text-sm text-[#181322] outline-none placeholder:text-[#968fa3]"
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Cari Velvet Noir, Ocean Mist, atau aroma..."
            type="search"
            value={searchValue}
          />
          {searchValue && (
            <button
              aria-label="Hapus pencarian"
              className="text-[#7c7488] hover:text-[#181322]"
              onClick={() => onSearchChange('')}
              type="button"
            >
              <Icon name="close" size={15} />
            </button>
          )}
        </label>

        {hasFilters && (
          <button
            className="h-11 shrink-0 rounded-full border border-[#e9e1f2] bg-[#f4effa] px-4 text-xs font-bold tracking-wide text-[#633e9e] uppercase transition-colors hover:bg-[#eadff6]"
            onClick={onClear}
            type="button"
          >
            Reset
          </button>
        )}
      </div>

      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
        <button
          className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
            !gender && !categoryId
              ? 'bg-[#181322] text-white'
              : 'bg-[#f4effa] text-[#5e566b] hover:bg-[#eae0f6]'
          }`}
          onClick={() => {
            onGenderChange('')
            onCategoryChange('')
          }}
          type="button"
        >
          Semua Aroma
        </button>

        {DEFAULT_CATEGORIES.map((cat) => {
          const active = gender === cat.target_gender && !categoryId
          return (
            <button
              key={cat.id}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                active
                  ? 'bg-[#633e9e] text-white'
                  : 'bg-[#f4effa] text-[#5e566b] hover:bg-[#eae0f6]'
              }`}
              onClick={() => {
                onCategoryChange('')
                onGenderChange(active ? '' : cat.target_gender)
              }}
              type="button"
            >
              {cat.name}
            </button>
          )
        })}

        {apiCategories
          .filter(
            (cat) =>
              !DEFAULT_CATEGORIES.some(
                (def) => String(def.id) === String(cat.id),
              ),
          )
          .map((cat) => {
            const active = String(categoryId) === String(cat.id)
            return (
              <button
                key={cat.id}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  active
                    ? 'bg-[#633e9e] text-white'
                    : 'bg-[#f4effa] text-[#5e566b] hover:bg-[#eae0f6]'
                }`}
                onClick={() => {
                  onGenderChange('')
                  onCategoryChange(active ? '' : String(cat.id))
                }}
                type="button"
              >
                {cat.name}
              </button>
            )
          })}
      </div>
    </section>
  )
}
