import Icon from '../common/Icon'

function resolveCategoryIcon(category) {
  const key = (category.icon || category.slug || category.name || '').toLowerCase()
  if (key.includes('women') || key.includes('wanita') || key.includes('female')) {
    return 'women'
  }
  if (key.includes('men') || key.includes('pria') || key.includes('male')) {
    return 'men'
  }
  if (key.includes('gift')) {
    return 'gift'
  }
  return 'bottle'
}

export default function CategoryRail({
  categories,
  categoryId,
  gender,
  onClear,
  onSelectCategory,
  onViewAll,
}) {
  return (
    <section aria-labelledby="categories-heading" className="mt-7 sm:mt-10" id="categories">
      <div className="flex items-center justify-between">
        <h2
          className="text-sm font-extrabold tracking-wider text-[#181322] uppercase sm:text-base"
          id="categories-heading"
        >
          KATEGORI
        </h2>
        <button
          className="text-xs font-bold tracking-wide text-[#633e9e] uppercase transition-colors hover:text-[#4e2d83] sm:text-xs"
          onClick={() => {
            onClear()
            if (onViewAll) onViewAll()
          }}
          type="button"
        >
          LIHAT SEMUA
        </button>
      </div>

      <div className="no-scrollbar mt-4 grid grid-cols-4 gap-3 sm:flex sm:flex-wrap sm:gap-6">
        {categories.map((category) => {
          const isGenderTab = Boolean(category.target_gender)
          const isActive = isGenderTab
            ? gender === category.target_gender && !categoryId
            : String(categoryId) === String(category.id)

          return (
            <button
              key={category.id}
              aria-pressed={isActive}
              className="group flex flex-col items-center gap-2 text-center"
              onClick={() => onSelectCategory(category)}
              type="button"
            >
              <span
                className={`flex h-14 w-14 items-center justify-center rounded-full border transition-all sm:h-16 sm:w-16 ${
                  isActive
                    ? 'border-[#633e9e] bg-[#633e9e] text-white shadow-[0_6px_16px_rgba(99,62,158,0.28)]'
                    : 'border-[#efe7f7] bg-[#f4effa] text-[#181322] group-hover:border-[#d6c4ee] group-hover:bg-[#ece2f8]'
                }`}
              >
                <Icon name={resolveCategoryIcon(category)} size={23} strokeWidth={1.6} />
              </span>
              <span
                className={`text-[10px] font-bold tracking-wider uppercase sm:text-xs ${
                  isActive ? 'text-[#633e9e]' : 'text-[#2e263b]'
                }`}
              >
                {category.name}
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
