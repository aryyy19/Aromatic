const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api'
).replace(/\/$/, '')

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
