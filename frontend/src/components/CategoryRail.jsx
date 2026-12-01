import Icon from './Icon'

function CategoryItem({ active, label, onClick }) {
  return (
    <button
      aria-pressed={active}
      className="flex w-16 shrink-0 flex-col items-center gap-2 text-xs text-[#342a22]"
      onClick={onClick}
      type="button"
    >
      <span
        aria-hidden="true"
        className={`flex h-14 w-14 items-center justify-center rounded-full transition-colors ${
          active
            ? 'bg-[#e9c5a9] text-[#713a20]'
            : 'bg-[#f2dfd1] text-[#754a34] hover:bg-[#ecd3c0]'
        }`}
      >
        <Icon name="bottle" size={20} />
      </span>
      {label}
    </button>
  )
}

export default function CategoryRail({
  categories,
  categoryError,
  categoryId,
  gender,
  isLoading,
  onCategoryChange,
  onGenderChange,
}) {
  return (
    <section
      aria-labelledby="categories-title"
      className="my-8 scroll-mt-8 sm:my-12"
      id="categories"
    >
      <div className="flex items-center justify-between">
        <div>
          <h2
            className="font-sans text-base font-semibold text-[#2c241e] sm:text-lg"
            id="categories-title"
          >
            Jelajahi kategori
          </h2>
        </div>
      </div>

      <div className="mt-4 flex gap-3 overflow-x-auto pb-2 [scrollbar-width:none]">
        {[
          { label: 'Wanita', value: 'female' },
          { label: 'Pria', value: 'male' },
          { label: 'Unisex', value: 'unisex' },
        ].map((category) => (
          <CategoryItem
            active={gender === category.value}
            key={category.value}
            label={category.label}
            onClick={() =>
              onGenderChange(gender === category.value ? '' : category.value)
            }
          />
        ))}
        {isLoading && (
          <span className="flex h-[72px] items-center px-4 text-sm text-[#7b7266]">
            Memuat kategori…
          </span>
        )}
        {!isLoading &&
          categories.map((category) => (
            <CategoryItem
              active={categoryId === String(category.id)}
              key={category.id}
              label={category.name}
              onClick={() =>
                onCategoryChange(
                  categoryId === String(category.id) ? '' : String(category.id),
                )
              }
            />
          ))}
      </div>
      {categoryError && (
        <p className="mt-3 text-sm text-[#8b3428]" role="status">
          Kategori belum dapat dimuat: {categoryError}
        </p>
      )}
    </section>
  )
}
