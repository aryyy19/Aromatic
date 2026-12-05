export default function ProductImage({ product, src, className = '' }) {
  const imageSrc = src || product?.image

  if (imageSrc) {
    return (
      <img
        alt={product?.name || 'Perfume bottle'}
        className={`block h-full w-full object-cover ${className}`}
        loading="lazy"
        src={imageSrc}
      />
    )
  }

  return (
    <div
      aria-label="Perfume bottle placeholder"
      className={`flex aspect-square w-full items-center justify-center bg-[#f3edf9] text-[#633e9e] ${className}`}
      role="img"
    />
  )
}
