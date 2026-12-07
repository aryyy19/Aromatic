const MAX_MESSAGES = 5
const keyFor = (userId) => `aromatic_chat_history_v1_${userId}`

function normalizeComparison(comparison) {
  if (!Array.isArray(comparison?.products) || comparison.products.length !== 2) return undefined
  const products = comparison.products.map((product) => {
    if (!Number.isInteger(product?.id) || typeof product.nama !== 'string') return null
    const result = { id: product.id }
    for (const field of ['nama', 'brand', 'kategori', 'gender', 'jenis', 'deskripsi']) {
      result[field] = typeof product[field] === 'string' ? product[field].slice(0, 4000) : null
    }
    for (const field of ['harga_rupiah', 'volume_ml', 'stok']) {
      const value = product[field]
      result[field] = (typeof value === 'number' || typeof value === 'string') && value !== '' && Number.isFinite(Number(value)) ? value : null
    }
    return result
  })
  return products.every(Boolean) ? { products } : undefined
}

function normalizeMessages(messages) {
  if (!Array.isArray(messages)) return []
  return messages.filter((message) => ['user', 'assistant'].includes(message?.role) && typeof message.text === 'string' && message.text.trim())
    .slice(-MAX_MESSAGES).map((message) => ({
      role: message.role,
      text: message.text.slice(0, 4000),
      products: Array.isArray(message.products) ? message.products.filter((name) => typeof name === 'string').slice(0, 2).map((name) => name.slice(0, 150)) : [],
      ...(message.role === 'assistant' ? { comparison: normalizeComparison(message.comparison) } : {}),
    }))
}

export function readChatHistory(userId) {
  if (!userId) return []
  try {
    return normalizeMessages(JSON.parse(window.localStorage.getItem(keyFor(userId)) || '[]'))
  } catch { return [] }
}

export function saveChatHistory(userId, messages) {
  if (!userId) return
  try {
    window.localStorage.setItem(keyFor(userId), JSON.stringify(normalizeMessages(messages)))
  } catch {
    // Percakapan tetap berjalan jika penyimpanan browser tidak tersedia atau penuh.
  }
}
