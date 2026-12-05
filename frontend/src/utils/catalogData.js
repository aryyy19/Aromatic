export const DEFAULT_CATEGORIES = [
  { id: 'women', name: 'Wanita', slug: 'women', target_gender: 'female', icon: 'women' },
  { id: 'men', name: 'Pria', slug: 'men', target_gender: 'male', icon: 'men' },
  { id: 'unisex', name: 'Unisex', slug: 'unisex', target_gender: 'unisex', icon: 'unisex' },
  { id: 'gift-sets', name: 'Paket Hadiah', slug: 'gift-sets', target_gender: 'gift', icon: 'gift' },
]

export const FALLBACK_PRODUCTS = [
  {
    id: 101,
    name: 'Velvet Noir',
    brand: 'Aromatic Atelier',
    category: { id: 'women', name: 'Wanita' },
    category_id: 'women',
    target_gender: 'female',
    fragrance_type: 'Eau de Parfum',
    description:
      'Perpaduan mewah anggrek hitam, vanila, dan nilam. Dalam, memikat, dan tak terlupakan untuk wanita modern.',
    price: 45,
    stock: 18,
    volume_ml: 50,
    image: '/images/velvet-noir.jpg',
    gallery: [
      '/images/velvet-noir.jpg',
      '/images/amber-elixir.jpg',
      '/images/rose-aura.jpg',
      '/images/ocean-mist.jpg',
    ],
    is_best_seller: true,
    is_new_arrival: true,
    notes: {
      top: 'Bergamot, Pir',
      heart: 'Anggrek Hitam, Mawar',
      base: 'Vanila, Nilam',
    },
  },
  {
    id: 102,
    name: 'Ocean Mist',
    brand: 'Aromatic Atelier',
    category: { id: 'men', name: 'Pria' },
    category_id: 'men',
    target_gender: 'male',
    fragrance_type: 'Eau de Parfum',
    description:
      'Kesegaran garam laut berpadu dengan bergamot hangat dan cedar pesisir. Bersih, menyegarkan, dan berkelas dari pagi hingga malam.',
    price: 48,
    stock: 22,
    volume_ml: 100,
    image: '/images/ocean-mist.jpg',
    gallery: [
      '/images/ocean-mist.jpg',
      '/images/velvet-noir.jpg',
      '/images/amber-elixir.jpg',
    ],
    is_best_seller: true,
    is_new_arrival: false,
    notes: {
      top: 'Garam Laut, Bergamot',
      heart: 'Clary Sage, Lavender',
      base: 'Kayu Cedar, Ambergris',
    },
  },
  {
    id: 103,
    name: 'Rose Aura',
    brand: 'Aromatic Atelier',
    category: { id: 'unisex', name: 'Unisex' },
    category_id: 'unisex',
    target_gender: 'unisex',
    fragrance_type: 'Eau de Parfum',
    description:
      'Mawar damask yang lembut dipadukan dengan leci segar dan white musk. Anggun namun tetap ringan untuk aktivitas sehari-hari.',
    price: 42,
    stock: 14,
    volume_ml: 50,
    image: '/images/rose-aura.jpg',
    gallery: [
      '/images/rose-aura.jpg',
      '/images/velvet-noir.jpg',
      '/images/amber-elixir.jpg',
    ],
    is_best_seller: true,
    is_new_arrival: true,
    notes: {
      top: 'Pink Pepper, Leci',
      heart: 'Mawar Damask, Peony',
      base: 'White Musk, Cashmere',
    },
  },
  {
    id: 104,
    name: 'Amber Elixir',
    brand: 'Aromatic Atelier',
    category: { id: 'unisex', name: 'Unisex' },
    category_id: 'unisex',
    target_gender: 'unisex',
    fragrance_type: 'Extrait de Parfum',
    description:
      'Amber keemasan hangat yang dirangkai bersama vanila Madagaskar, saffron, dan kayu cendana untuk kesan malam yang mewah.',
    price: 54,
    stock: 11,
    volume_ml: 75,
    image: '/images/amber-elixir.jpg',
    gallery: [
      '/images/amber-elixir.jpg',
      '/images/velvet-noir.jpg',
      '/images/ocean-mist.jpg',
    ],
    is_best_seller: true,
    is_new_arrival: true,
    notes: {
      top: 'Saffron, Mandarin',
      heart: 'Resin Amber, Melati',
      base: 'Vanila Madagaskar, Cendana',
    },
  },
  {
    id: 105,
    name: 'Lavender Silk',
    brand: 'Maison Violette',
    category: { id: 'women', name: 'Wanita' },
    category_id: 'women',
    target_gender: 'female',
    fragrance_type: 'Eau de Parfum',
    description:
      'Bunga lavender Prancis yang dilembutkan oleh iris dan tonka bean. Menenangkan, cerah, dan penuh kenyamanan.',
    price: 46,
    stock: 9,
    volume_ml: 50,
    image: '/images/velvet-noir.jpg',
    gallery: ['/images/velvet-noir.jpg', '/images/rose-aura.jpg'],
    is_best_seller: false,
    is_new_arrival: true,
    notes: {
      top: 'Lavender, Neroli',
      heart: 'Iris, Violet',
      base: 'Tonka Bean, Musk',
    },
  },
  {
    id: 106,
    name: 'Noir Cedar',
    brand: 'Maison Violette',
    category: { id: 'men', name: 'Pria' },
    category_id: 'men',
    target_gender: 'male',
    fragrance_type: 'Eau de Toilette',
    description:
      'Kapulaga dan juniper berpadu dengan kayu cedar Atlas serta vetiver gelap. Tegas, maskulin, dan memikat.',
    price: 49,
    stock: 15,
    volume_ml: 100,
    image: '/images/ocean-mist.jpg',
    gallery: ['/images/ocean-mist.jpg', '/images/amber-elixir.jpg'],
    is_best_seller: false,
    is_new_arrival: false,
    notes: {
      top: 'Kapulaga, Grapefruit',
      heart: 'Juniper Berry, Geranium',
      base: 'Kayu Cedar, Vetiver',
    },
  },
  {
    id: 107,
    name: 'Signature Trio Set',
    brand: 'Aromatic Atelier',
    category: { id: 'gift-sets', name: 'Paket Hadiah' },
    category_id: 'gift-sets',
    target_gender: 'gift',
    fragrance_type: 'Koleksi Hadiah',
    description:
      'Kotak hadiah eksklusif berisi Velvet Noir, Ocean Mist, dan Rose Aura dalam botol kristal 30 ml yang praktis dibawa bepergian.',
    price: 89,
    stock: 7,
    volume_ml: 90,
    image: '/images/amber-elixir.jpg',
    gallery: [
      '/images/amber-elixir.jpg',
      '/images/velvet-noir.jpg',
      '/images/ocean-mist.jpg',
      '/images/rose-aura.jpg',
    ],
    is_best_seller: true,
    is_new_arrival: true,
    notes: {
      top: 'Bergamot, Leci, Garam Laut',
      heart: 'Anggrek Hitam, Mawar, Sage',
      base: 'Vanila, Kayu Cedar, Musk',
    },
  },
  {
    id: 108,
    name: 'Petal Cashmere',
    brand: 'Aromatic Atelier',
    category: { id: 'gift-sets', name: 'Paket Hadiah' },
    category_id: 'gift-sets',
    target_gender: 'gift',
    fragrance_type: 'Paket Hadiah Duo',
    description:
      'Perpaduan manis Rose Aura Eau de Parfum dan pouch beludru beraroma lembut dalam kemasan hadiah yang elegan.',
    price: 64,
    stock: 12,
    volume_ml: 75,
    image: '/images/rose-aura.jpg',
    gallery: ['/images/rose-aura.jpg', '/images/velvet-noir.jpg'],
    is_best_seller: false,
    is_new_arrival: true,
    notes: {
      top: 'Pir Putih, Bergamot',
      heart: 'Peony, Mawar Putih',
      base: 'Kayu Cashmere, Amber',
    },
  },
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
