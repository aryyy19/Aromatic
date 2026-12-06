const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api'
).replace(/\/$/, '')

const COMPARE_AI_CACHE_KEY = 'aromatic_ai_compare_cache_v1'

async function requestPayload(path, { signal } = {}) {
  let response

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      headers: { Accept: 'application/json' },
      signal,
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error

    throw new Error(
      `Unable to reach API (${API_BASE_URL}).`,
      { cause: error },
    )
  }

  const payload = await response.json()

  if (!response.ok) {
    throw new Error(
      payload.message || `API request failed with status ${response.status}.`,
    )
  }

  return payload
}

async function request(path, options) {
  const payload = await requestPayload(path, options)

  if (!Array.isArray(payload.data)) {
    throw new Error('Invalid API response format: expected array in data.')
  }

  return payload.data
}

export function getCategories(signal) {
  return request('/categories', { signal })
}

export function getProducts(filters = {}, signal) {
  const query = new URLSearchParams({ per_page: '24' })

  Object.entries(filters).forEach(([key, value]) => {
    if (value) query.set(key, value)
  })

  return request(`/products?${query.toString()}`, { signal })
}

export async function getProductByIdentifier(identifier, signal) {
  const payload = await requestPayload(
    `/products/${encodeURIComponent(identifier)}`,
    { signal },
  )

  if (!payload?.data || Array.isArray(payload.data)) {
    throw new Error('Invalid API response format: expected product object in data.')
  }

  return payload.data
}

function encodeGenderCode(targetGender) {
  if (targetGender === 'female') return 'W'
  if (targetGender === 'male') return 'M'
  return 'U'
}

export function buildCompactComparePayload(products, preference = 'serbaguna') {
  const compactProducts = products
    .map((product) => {
      const notes = product.notes
        ? [product.notes.top, product.notes.heart, product.notes.base]
            .filter(Boolean)
            .join('|')
            .slice(0, 110)
        : ''

      const trimmedDesc = String(product.description || '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 90)

      return {
        id: Number(product.id),
        n: String(product.name || '').slice(0, 80),
        b: String(product.brand || '').slice(0, 50),
        g: encodeGenderCode(product.target_gender),
        t: String(product.fragrance_type || '').slice(0, 50),
        pr: Number(product.price) || 0,
        ...(product.volume_ml ? { v: Number(product.volume_ml) } : {}),
        ...(notes ? { nt: notes } : {}),
        ...(trimmedDesc ? { d: trimmedDesc } : {}),
      }
    })
    .sort((a, b) => a.id - b.id)

  const trimmedPref = String(preference || 'serbaguna')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120)

  return {
    p: compactProducts,
    u: trimmedPref || 'serbaguna',
  }
}

function readLocalAiCache(cacheSignature) {
  try {
    const raw = window.sessionStorage.getItem(COMPARE_AI_CACHE_KEY)
    const map = raw ? JSON.parse(raw) : {}
    const entry = map[cacheSignature] || null
    return entry?.source === 'gemini' ? entry : null
  } catch {
    return null
  }
}

function writeLocalAiCache(cacheSignature, value) {
  try {
    const raw = window.sessionStorage.getItem(COMPARE_AI_CACHE_KEY)
    const map = raw ? JSON.parse(raw) : {}
    const keys = Object.keys(map)
    if (keys.length >= 20) {
      delete map[keys[0]]
    }
    map[cacheSignature] = value
    window.sessionStorage.setItem(COMPARE_AI_CACHE_KEY, JSON.stringify(map))
  } catch {
    // Ignore storage quota errors
  }
}

export async function getCompareAiRecommendation(
  products,
  preference = 'serbaguna',
  signal,
) {
  const compactPayload = buildCompactComparePayload(products, preference)
  const signature = JSON.stringify(compactPayload)

  const cached = readLocalAiCache(signature)
  if (cached) {
    return {
      ...cached,
      cached: true,
    }
  }

  let response
  try {
    response = await fetch(`${API_BASE_URL}/compare/recommend`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: signature,
      signal,
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new Error(
      `Tidak dapat terhubung ke API (${API_BASE_URL}) untuk rekomendasi AI.`,
      { cause: error },
    )
  }

  const payload = await response.json()
  if (!response.ok || !payload?.data) {
    throw new Error(
      payload?.message ||
        `Gagal mendapatkan rekomendasi AI (status ${response.status}).`,
    )
  }

  if (payload.data.source === 'gemini') {
    writeLocalAiCache(signature, payload.data)
  }
  return payload.data
}
