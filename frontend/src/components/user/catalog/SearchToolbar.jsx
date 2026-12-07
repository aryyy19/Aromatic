import Icon from '../../admin/AdminIcon'

export default function SearchToolbar({
  apiCategories = [],
  categoryId,
  gender,
  onCategoryChange,
  onClear,
  onGenderChange,
  onSearchChange,
  searchValue,
}) {
  const hasFilters = Boolean(searchValue.trim() || categoryId || gender)

  return (
    <section aria-label="Cari dan filter parfum" className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <label className="flex h-11 flex-1 items-center gap-2.5 rounded-2xl border border-[#e3d7f3] bg-[#fcfbfe] px-4 text-[#6e677a] transition-colors focus-within:border-[#633e9e] focus-within:bg-white">
        <Icon name="search" size={18} />
        <span className="sr-only">Cari parfum di Aromatic</span>
        <input
          className="w-full min-w-0 bg-transparent text-sm text-[#181322] outline-none placeholder:text-[#968fa3]"
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Cari parfum atau merek..."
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
            <Icon name="close" size={16} />
          </button>
        )}
      </label>

      <select
        aria-label="Pilih kategori parfum"
        className="h-11 w-full rounded-2xl border border-[#e3d7f3] bg-[#fcfbfe] px-4 text-sm font-semibold text-[#181322] outline-none focus:border-[#633e9e] sm:w-56"
        onChange={(event) => {
          onCategoryChange(event.target.value)
          onGenderChange('')
        }}
        value={categoryId}
      >
        <option value="">Semua Kategori</option>
        {apiCategories.map((category) => (
          <option key={category.id} value={category.id}>{category.name}</option>
        ))}
      </select>

      {hasFilters && onClear && (
        <button
          className="h-11 shrink-0 rounded-2xl border border-[#e3d7f3] bg-[#f4effa] px-4 text-xs font-bold text-[#633e9e] uppercase transition-colors hover:bg-[#e8ddf6]"
          onClick={onClear}
          type="button"
        >
          Reset
        </button>
      )}
    </section>
  )
}
