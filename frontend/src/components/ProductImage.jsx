export default function ProductImage({ product, className = '' }) {
  if (product.image) {
    return (
      <img
        alt={product.name}
        className={`block w-full object-cover ${className}`}
        loading="lazy"
        src={product.image}
      />
    )
  }

  return (
    <div
      aria-label="Area foto produk"
      className={`aspect-square w-full bg-[#f5e7db] ${className}`}
      role="img"
    />
  )
}
