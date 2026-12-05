// Daftar metode pembayaran yang diizinkan sesuai ENUM backend (qris, transfer_bank)
export const PAYMENT_OPTIONS = [
  {
    id: 'qris',
    label: 'QRIS',
    description: 'Scan QR dari e-wallet atau m-banking',
  },
  {
    id: 'transfer_bank',
    label: 'Transfer Bank',
    description: 'Verifikasi manual via rekening toko',
  },
]

const PAYMENT_LABELS = Object.fromEntries(
  PAYMENT_OPTIONS.map((option) => [option.id, option.label]),
)

// Mengubah nilai ENUM dari API menjadi label yang rapi untuk pengguna dan admin
export function formatPaymentMethod(value) {
  if (!value) return 'QRIS'
  return PAYMENT_LABELS[value] || value
}
