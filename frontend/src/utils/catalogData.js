export const DEFAULT_CATEGORIES = [
  { id: 'women', name: 'Wanita', slug: 'women', target_gender: 'female', icon: 'women' },
  { id: 'men', name: 'Pria', slug: 'men', target_gender: 'male', icon: 'men' },
  { id: 'unisex', name: 'Unisex', slug: 'unisex', target_gender: 'unisex', icon: 'unisex' },
  { id: 'gift-sets', name: 'Paket Hadiah', slug: 'gift-sets', target_gender: 'gift', icon: 'gift' },
]

const IMAGE_BY_GENDER = {
  female: '/images/velvet-noir.jpg',
  male: '/images/ocean-mist.jpg',
  unisex: '/images/rose-aura.jpg',
  gift: '/images/amber-elixir.jpg',
}

const NOTES_BY_FRAGRANCE = [
  {
    match: /lavender|orchid|floral/i,
    notes: { top: 'Bergamot, Pir', heart: 'Anggrek Hitam, Mawar', base: 'Vanila, Nilam' },
  },
  {
    match: /aquatic|fresh|citrus/i,
    notes: { top: 'Garam Laut, Bergamot', heart: 'Clary Sage, Lavender', base: 'Kayu Cedar, Ambergris' },
  },
  {
    match: /amber|woody|spicy/i,
    notes: { top: 'Saffron, Lada Hitam', heart: 'Resin Amber, Geranium', base: 'Cendana, Nilam' },
  },
  {
    match: /sweet|fruity|gourmand/i,
    notes: { top: 'Pink Pepper, Leci', heart: 'Mawar Damask, Melati', base: 'Vanila, White Musk' },
  },
]

export function enrichProduct(product) {
  const fallbackImage =
    IMAGE_BY_GENDER[product.target_gender] || '/images/velvet-noir.jpg'
  const primaryImage = product.image || fallbackImage
  const matchedNotes =
    NOTES_BY_FRAGRANCE.find((entry) =>
      entry.match.test(product.fragrance_type || ''),
    )?.notes || {
      top: 'Bergamot, Kulit Jeruk',
      heart: 'Anggrek, Bunga Putih',
      base: 'Vanila, Cendana',
    }

  const gallery =
    Array.isArray(product.gallery) && product.gallery.length > 0
      ? [primaryImage, ...product.gallery].filter(
          (img, index, arr) => Boolean(img) && arr.indexOf(img) === index,
        )
      : [
          primaryImage,
          '/images/velvet-noir.jpg',
          '/images/ocean-mist.jpg',
          '/images/rose-aura.jpg',
        ].filter((img, index, arr) => arr.indexOf(img) === index)

  return {
    ...product,
    image: primaryImage,
    gallery,
    notes: product.notes || matchedNotes,
  }
}

export function getGenderLabel(product) {
  if (product.target_gender === 'gift' || product.category?.name === 'Gift Sets' || product.category?.name === 'Paket Hadiah') {
    return 'PAKET HADIAH'
  }
  if (product.target_gender === 'female') return 'WANITA'
  if (product.target_gender === 'male') return 'PRIA'
  if (product.target_gender === 'unisex') return 'UNISEX'
  return (product.category?.name || 'PARFUM').toUpperCase()
}
