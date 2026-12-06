const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api'
).replace(/\/$/, '')

async function authRequest(path, { body, method = 'GET', signal, token } = {}) {
  const headers = { Accept: 'application/json' }
  const options = { headers, method, signal }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    options.body = JSON.stringify(body)
  }

  let response

  try {
    response = await fetch(`${API_BASE_URL}${path}`, options)
  } catch (error) {
    if (error.name === 'AbortError') throw error

    throw new Error(
      `Tidak dapat terhubung ke server (${API_BASE_URL}). Pastikan backend Laravel sedang berjalan.`,
      { cause: error },
    )
  }

  const responseText = await response.text()
  let payload = {}

  if (responseText) {
    try {
      payload = JSON.parse(responseText)
    } catch (error) {
      throw new Error('Respons server tidak valid.', { cause: error })
    }
  }

  if (!response.ok) {
    const fieldErrors = payload.errors || {}
    const validationMessage = Object.values(fieldErrors).flat().join(' ')

    const apiError = new Error(
      validationMessage ||
        payload.message ||
        `Permintaan gagal dengan status ${response.status}.`,
    )
    apiError.status = response.status
    apiError.fieldErrors = fieldErrors
    throw apiError
  }

  return payload
}

export function loginAccount({ email, password }) {
  return authRequest('/login', {
    body: { email, password },
    method: 'POST',
  })
}

export function registerAccount({ name, email, password }) {
  return authRequest('/register', {
    body: { name, email, password },
    method: 'POST',
  })
}

export function getCurrentUser(token, signal) {
  return authRequest('/user', { signal, token })
}

export function logoutAccount(token) {
  return authRequest('/logout', {
    method: 'POST',
    token,
  })
}

export function getUserOrders(token, pageOrSignal = 1, maybeSignal) {
  let page = 1
  let signal = maybeSignal

  if (pageOrSignal && typeof pageOrSignal === 'object') {
    signal = pageOrSignal
  } else if (typeof pageOrSignal === 'number' && pageOrSignal > 1) {
    page = pageOrSignal
  }

  return authRequest(`/orders?page=${page}`, { signal, token })
}

export function getUserCart(token, signal) {
  return authRequest('/cart', { signal, token })
}

export function addUserCartItem(token, productId, quantity) {
  return authRequest('/cart', {
    body: { product_id: productId, quantity },
    method: 'POST',
    token,
  })
}

export function updateUserCartItem(token, cartItemId, quantity) {
  return authRequest(`/cart/${cartItemId}`, {
    body: { quantity },
    method: 'PUT',
    token,
  })
}

export function removeUserCartItem(token, cartItemId) {
  return authRequest(`/cart/${cartItemId}`, {
    method: 'DELETE',
    token,
  })
}

export function clearUserCart(token) {
  return authRequest('/cart', {
    method: 'DELETE',
    token,
  })
}

export function checkoutUserCart(token, payload) {
  const isStringPayload = typeof payload === 'string'
  const shippingAddress = isStringPayload ? payload : payload?.shippingAddress
  const paymentMethod = isStringPayload
    ? 'QRIS'
    : payload?.paymentMethod || 'QRIS'
  const items = !isStringPayload && Array.isArray(payload?.items) && payload.items.length > 0
    ? payload.items
    : undefined

  return authRequest('/checkout', {
    body: {
      payment_method: paymentMethod,
      shipping_address: shippingAddress,
      ...(items ? { items } : {}),
    },
    method: 'POST',
    token,
  })
}
