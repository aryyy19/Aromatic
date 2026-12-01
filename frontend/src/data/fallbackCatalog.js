export const DEFAULT_CATEGORIES = [
  { id: 'women', name: 'Women', slug: 'women', target_gender: 'female', icon: 'women' },
  { id: 'men', name: 'Men', slug: 'men', target_gender: 'male', icon: 'men' },
  { id: 'unisex', name: 'Unisex', slug: 'unisex', target_gender: 'unisex', icon: 'unisex' },
  { id: 'gift-sets', name: 'Gift Sets', slug: 'gift-sets', target_gender: 'gift', icon: 'gift' },
]

export const FALLBACK_PRODUCTS = [
  {
    id: 101,
    name: 'Velvet Noir',
    brand: 'Aromatic Atelier',
    category: { id: 'women', name: 'Women' },
    category_id: 'women',
    target_gender: 'female',
    fragrance_type: 'Eau de Parfum',
    description:
      'A luxurious blend of black orchid, vanilla and patchouli. Deep, seductive and unforgettable. Made for the modern sensual woman.',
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
      top: 'Bergamot, Pear',
      heart: 'Black Orchid, Rose',
      base: 'Vanilla, Patchouli',
    },
  },
  {
    id: 102,
    name: 'Ocean Mist',
    brand: 'Aromatic Atelier',
    category: { id: 'men', name: 'Men' },
    category_id: 'men',
    target_gender: 'male',
    fragrance_type: 'Eau de Parfum',
    description:
      'Crisp marine salt meets sun-warmed bergamot and coastal cedar. Clean, invigorating and effortlessly refined from morning to night.',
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
      top: 'Sea Salt, Bergamot',
      heart: 'Clary Sage, Lavender',
      base: 'Cedarwood, Ambergris',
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
      'Velvety damask rose lifted by sparkling lychee and draped in soft white musk. Delicate yet radiant with an airy modern trail.',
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
      top: 'Pink Pepper, Lychee',
      heart: 'Damask Rose, Peony',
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
      'Warm golden amber woven with Madagascar vanilla bean, saffron threads, and smoked sandalwood for an opulent evening aura.',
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
      heart: 'Amber Resin, Jasmine',
      base: 'Madagascar Vanilla, Sandalwood',
    },
  },
  {
    id: 105,
    name: 'Lavender Silk',
    brand: 'Maison Violette',
    category: { id: 'women', name: 'Women' },
    category_id: 'women',
    target_gender: 'female',
    fragrance_type: 'Eau de Parfum',
    description:
      'French lavender blossoms softened by iris butter and creamy tonka bean. Calm, luminous and deeply comforting.',
    price: 46,
    stock: 9,
    volume_ml: 50,
    image: '/images/velvet-noir.jpg',
    gallery: ['/images/velvet-noir.jpg', '/images/rose-aura.jpg'],
    is_best_seller: false,
    is_new_arrival: true,
    notes: {
      top: 'Lavender, Neroli',
      heart: 'Iris Butter, Violet',
      base: 'Tonka Bean, Musk',
    },
  },
  {
    id: 106,
    name: 'Noir Cedar',
    brand: 'Maison Violette',
    category: { id: 'men', name: 'Men' },
    category_id: 'men',
    target_gender: 'male',
    fragrance_type: 'Eau de Toilette',
    description:
      'Spiced cardamom and crushed juniper layered over smoky Atlas cedar and dark vetiver. Tailored and magnetic.',
    price: 49,
    stock: 15,
    volume_ml: 100,
    image: '/images/ocean-mist.jpg',
    gallery: ['/images/ocean-mist.jpg', '/images/amber-elixir.jpg'],
    is_best_seller: false,
    is_new_arrival: false,
    notes: {
      top: 'Cardamom, Grapefruit',
      heart: 'Juniper Berry, Geranium',
      base: 'Atlas Cedar, Vetiver',
    },
  },
  {
    id: 107,
    name: 'Signature Trio Set',
    brand: 'Aromatic Atelier',
    category: { id: 'gift-sets', name: 'Gift Sets' },
    category_id: 'gift-sets',
    target_gender: 'gift',
    fragrance_type: 'Gift Collection',
    description:
      'A curated luxury gift box featuring Velvet Noir, Ocean Mist, and Rose Aura in travel-ready 30 ml crystal atomizers.',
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
      top: 'Bergamot, Lychee, Sea Salt',
      heart: 'Black Orchid, Rose, Sage',
      base: 'Vanilla, Cedarwood, Musk',
    },
  },
  {
    id: 108,
    name: 'Petal Cashmere',
    brand: 'Aromatic Atelier',
    category: { id: 'gift-sets', name: 'Gift Sets' },
    category_id: 'gift-sets',
    target_gender: 'gift',
    fragrance_type: 'Duo Gift Set',
    description:
      'An intimate pairing of Rose Aura Eau de Parfum and a scented velvet pouch, boxed for effortless gifting.',
    price: 64,
    stock: 12,
    volume_ml: 75,
    image: '/images/rose-aura.jpg',
    gallery: ['/images/rose-aura.jpg', '/images/velvet-noir.jpg'],
    is_best_seller: false,
    is_new_arrival: true,
    notes: {
      top: 'White Pear, Bergamot',
      heart: 'Peony, White Rose',
      base: 'Cashmere Wood, Amber',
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
    notes: { top: 'Bergamot, Pear', heart: 'Black Orchid, Rose', base: 'Vanilla, Patchouli' },
  },
  {
    match: /aquatic|fresh|citrus/i,
    notes: { top: 'Sea Salt, Bergamot', heart: 'Clary Sage, Lavender', base: 'Cedarwood, Ambergris' },
  },
  {
    match: /amber|woody|spicy/i,
    notes: { top: 'Saffron, Black Pepper', heart: 'Amber Resin, Geranium', base: 'Sandalwood, Patchouli' },
  },
  {
    match: /sweet|fruity|gourmand/i,
    notes: { top: 'Pink Pepper, Lychee', heart: 'Damask Rose, Jasmine', base: 'Vanilla, White Musk' },
  },
]

export function enrichProduct(product) {
  const fallbackImage =
    IMAGE_BY_GENDER[product.target_gender] || '/images/velvet-noir.png'
  const primaryImage = product.image || fallbackImage
  const matchedNotes =
    NOTES_BY_FRAGRANCE.find((entry) =>
      entry.match.test(product.fragrance_type || ''),
    )?.notes || {
      top: 'Bergamot, Citrus Zest',
      heart: 'Orchid, White Floral',
      base: 'Vanilla, Sandalwood',
    }

  const gallery =
    Array.isArray(product.gallery) && product.gallery.length > 0
      ? product.gallery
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
  if (product.target_gender === 'gift' || product.category?.name === 'Gift Sets') {
    return 'GIFT SETS'
  }
  if (product.target_gender === 'female') return 'WOMEN'
  if (product.target_gender === 'male') return 'MEN'
  if (product.target_gender === 'unisex') return 'UNISEX'
  return (product.category?.name || 'FRAGRANCE').toUpperCase()
}
