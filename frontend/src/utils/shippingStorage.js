const ADDRESS_BOOK_PREFIX = 'aromatic_saved_addresses_'
const DIRECT_CHECKOUT_KEY = 'aromatic_direct_checkout_item'

// Fungsi getStorageKey menangani satu langkah pada fitur terkait.
function getStorageKey(userId) {
  return `${ADDRESS_BOOK_PREFIX}${userId || 'guest'}`
}

export function getSavedAddresses(userId) {
  try {
    const raw = window.localStorage.getItem(getStorageKey(userId))
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveShippingAddress(userId, entry) {
  const existing = getSavedAddresses(userId)
  const id = entry.id || `addr-${Date.now()}`
  const normalized = {
    id,
    label: (entry.label || 'Rumah').trim(),
    recipientName: (entry.recipientName || '').trim(),
    phone: (entry.phone || '').trim(),
    city: (entry.city || '').trim(),
    postalCode: (entry.postalCode || '').trim(),
    streetAddress: (entry.streetAddress || '').trim(),
    notes: (entry.notes || '').trim(),
    isDefault: Boolean(entry.isDefault ?? true),
    updatedAt: new Date().toISOString(),
  }

  const next = existing.filter((item) => item.id !== id)
  if (normalized.isDefault) {
    next.forEach((item) => {
      item.isDefault = false
    })
  }

  const updated = [normalized, ...next]

  try {
    window.localStorage.setItem(getStorageKey(userId), JSON.stringify(updated))
  } catch {
    // Ignore quota errors
  }

  return updated
}

export function deleteSavedAddress(userId, addressId) {
  const existing = getSavedAddresses(userId)
  const updated = existing.filter((item) => item.id !== addressId)
  if (updated.length > 0 && !updated.some((item) => item.isDefault)) {
    updated[0].isDefault = true
  }

  try {
    window.localStorage.setItem(getStorageKey(userId), JSON.stringify(updated))
  } catch {
    // Ignore quota errors
  }

  return updated
}

export function formatShippingAddressText(form) {
  const name = (form.recipientName || '').trim()
  const phone = (form.phone || '').trim()
  const street = (form.streetAddress || '').trim()
  const city = (form.city || '').trim()
  const postal = (form.postalCode || '').trim()
  const notes = (form.notes || '').trim()

  const header = phone ? `${name} (${phone})` : name
  const location = [street, city, postal].filter(Boolean).join(', ')
  const base = header ? `${header} — ${location}` : location

  return notes ? `${base} [Catatan: ${notes}]` : base
}

export function saveDirectCheckoutItem(product, quantity = 1) {
  try {
    window.sessionStorage.setItem(
      DIRECT_CHECKOUT_KEY,
      JSON.stringify({ product, quantity }),
    )
  } catch {
    // Ignore storage errors
  }
}

export function readDirectCheckoutItem() {
  try {
    const raw = window.sessionStorage.getItem(DIRECT_CHECKOUT_KEY)
    const parsed = raw ? JSON.parse(raw) : null
    if (parsed?.product?.id) {
      return {
        product: parsed.product,
        quantity: Math.max(1, Number(parsed.quantity) || 1),
      }
    }
    return null
  } catch {
    return null
  }
}

export function clearDirectCheckoutItem() {
  try {
    window.sessionStorage.removeItem(DIRECT_CHECKOUT_KEY)
  } catch {
    // Ignore storage errors
  }
}
