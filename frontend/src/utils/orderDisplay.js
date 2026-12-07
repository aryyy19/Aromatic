export const ORDER_STATUS_LABELS = {
  pending: 'Menunggu',
  paid: 'Dibayar',
  shipped: 'Dikirim',
  completed: 'Selesai',
  cancelled: 'Dibatalkan',
}

// Fungsi formatMemberDate menangani satu langkah pada fitur terkait.
export function formatMemberDate(value, withTime = false) {
  if (!value) return 'Baru bergabung'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Aktif'
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    ...(withTime ? { timeStyle: 'short' } : {}),
  }).format(date)
}

