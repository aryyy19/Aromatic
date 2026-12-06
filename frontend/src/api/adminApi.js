const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api'
).replace(/\/$/, '')

async function request(path, { body, method = 'GET', signal, token } = {}) {
  const headers = { Accept: 'application/json' }
  const options = { headers, method, signal }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  if (body instanceof FormData) {
    options.body = body
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    options.body = JSON.stringify(body)
  }

  let response

  try {
    response = await fetch(`${API_BASE_URL}${path}`, options)
  } catch (error) {
    if (error.name === 'AbortError') throw error

    throw new Error(
      `Tidak dapat terhubung ke API (${API_BASE_URL}). Pastikan backend Laravel berjalan.`,
      { cause: error },
    )
  }

  const responseText = await response.text()
  let payload = {}

  if (responseText) {
    try {
      payload = JSON.parse(responseText)
    } catch (error) {
      throw new Error('Respons API tidak dapat dibaca sebagai JSON.', {
        cause: error,
      })
    }
  }

  if (!response.ok) {
    const validationMessage = Object.values(payload.errors || {})
      .flat()
      .join(' ')

    throw new Error(
      validationMessage ||
        payload.message ||
        `Permintaan API gagal dengan status ${response.status}.`,
    )
  }

  return payload
}

function withQuery(path, values) {
  const query = new URLSearchParams()

  Object.entries(values).forEach(([key, value]) => {
    if (value !== '' && value !== undefined && value !== null) {
      query.set(key, value)
    }
  })

  return query.size ? `${path}?${query.toString()}` : path
}

export function adminRequest(path, options) {
  return request(path, options)
}

export function getAdminStats(token, signal) {
  return request('/admin/stats', { signal, token })
}

export function getAdminCategories(token, signal) {
  return request('/admin/categories', { signal, token })
}

export function saveAdminCategory(token, name, categoryId) {
  const path = categoryId ? `/admin/categories/${categoryId}` : '/admin/categories'

  return request(path, {
    body: { name },
    method: categoryId ? 'PUT' : 'POST',
    token,
  })
}

export function deleteAdminCategory(token, categoryId) {
  return request(`/admin/categories/${categoryId}`, {
    method: 'DELETE',
    token,
  })
}

export function getAdminProducts(token, filters, signal) {
  const path = withQuery('/admin/products', {
    search: filters.search,
    category_id: filters.categoryId,
    is_active: filters.isActive,
    low_stock: filters.lowStock ? '1' : undefined,
    page: filters.page,
    per_page: filters.perPage || 12,
  })

  return request(path, { signal, token })
}

export function getAdminProduct(token, productId, signal) {
  return request(`/admin/products/${productId}`, { signal, token })
}

export function generateAdminProductDescription(token, productData, signal) {
  const payload = {
    n: String(productData.name || '').trim().slice(0, 150),
    ...(productData.brand ? { b: String(productData.brand).trim().slice(0, 100) } : {}),
    ...(productData.target_gender ? { g: productData.target_gender } : {}),
    ...(productData.fragrance_type
      ? { t: String(productData.fragrance_type).trim().slice(0, 100) }
      : {}),
    ...(productData.volume_ml ? { v: Number(productData.volume_ml) } : {}),
    ...(productData.hint ? { hint: String(productData.hint).trim().slice(0, 120) } : {}),
  }

  return request('/admin/products/generate-description', {
    body: payload,
    method: 'POST',
    signal,
    token,
  })
}

export function saveAdminProduct(
  token,
  fields,
  image,
  productId,
  galleryOptions = {},
) {
  const body = new FormData()

  Object.entries(fields).forEach(([key, value]) => {
    body.append(key, value)
  })

  if (image) {
    body.append('image', image)
  }

  const {
    clearImage = false,
    galleryFiles = [],
    galleryUrls = [],
    imageUrl = '',
    retainedGallery = [],
    syncGallery = false,
  } = galleryOptions

  if (imageUrl) {
    body.append('image_url', imageUrl)
  } else if (clearImage) {
    body.append('clear_image', '1')
  }

  if (syncGallery) {
    body.append('sync_gallery', '1')
    retainedGallery.forEach((item) => {
      body.append('retained_gallery[]', item)
    })
  }

  galleryFiles.forEach((file) => {
    body.append('gallery_images[]', file)
  })

  galleryUrls.forEach((url) => {
    body.append('gallery_urls[]', url)
  })

  const path = productId ? `/admin/products/${productId}` : '/admin/products'

  if (productId) {
    body.append('_method', 'PUT')
  }

  return request(path, {
    body,
    method: 'POST',
    token,
  })
}

export function deleteAdminProduct(token, productId) {
  return request(`/admin/products/${productId}`, {
    method: 'DELETE',
    token,
  })
}

export function getAdminOrders(token, pageOrFilters = 1, signal) {
  const filters =
    typeof pageOrFilters === 'object' && pageOrFilters !== null
      ? pageOrFilters
      : { page: pageOrFilters }

  return request(
    withQuery('/admin/orders', {
      page: filters.page || 1,
      status: filters.status,
    }),
    { signal, token },
  )
}

export function getAdminOrder(token, orderId, signal) {
  return request(`/admin/orders/${orderId}`, { signal, token })
}

export function updateAdminOrderStatus(token, orderId, status) {
  return request(`/admin/orders/${orderId}/status`, {
    body: { status },
    method: 'PATCH',
    token,
  })
}
