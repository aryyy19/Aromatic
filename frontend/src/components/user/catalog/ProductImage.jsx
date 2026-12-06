import { useState } from 'react'
import Icon from '../../admin/AdminIcon'

export default function ProductImage({ product, src, className = '' }) {
  const imageSrc = src || product?.image
  const [failedSrc, setFailedSrc] = useState('')

  if (imageSrc && failedSrc !== imageSrc) {
    return (
      <img
        alt={product?.name || 'Perfume bottle'}
        className={`block h-full w-full object-cover ${className}`}
        loading="lazy"
        onError={() => setFailedSrc(imageSrc)}
        referrerPolicy="no-referrer"
        src={imageSrc}
      />
    )
  }

  return (
    <div
      aria-label={product?.name ? `Foto ${product.name} belum tersedia` : 'Perfume bottle placeholder'}
      className={`flex h-full w-full items-center justify-center bg-[#f3edf9] text-[#633e9e] ${className}`}
      role="img"
    >
      <Icon className="opacity-45" name="image" size={18} />
    </div>
  )
}
