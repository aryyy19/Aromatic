const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api'
).replace(/\/$/, '')

async function request(path, { signal } = {}) {
  let response

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      headers: { Accept: 'application/json' },
      signal,
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error

    throw new Error(
      `Tidak dapat terhubung ke API (${API_BASE_URL}). Pastikan backend Laravel berjalan.`,
      { cause: error },
    )
  }

  const payload = await response.json()

  if (!response.ok) {
    throw new Error(
      payload.message || `Permintaan API gagal dengan status ${response.status}.`,
    )
  }

  if (!Array.isArray(payload.data)) {
    throw new Error('Format respons API tidak sesuai: data harus berupa daftar.')
  }

  return payload.data
}

export function getCategories(signal) {
  return request('/categories', { signal })
}

export function getProducts(filters, signal) {
  const query = new URLSearchParams({ per_page: '24' })

  Object.entries(filters).forEach(([key, value]) => {
    if (value) query.set(key, value)
  })

  return request(`/products?${query.toString()}`, { signal })
}
