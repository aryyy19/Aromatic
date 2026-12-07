import { createContext } from 'react'
import apiClient from './apiClient'

// Kirim pertanyaan, riwayat, dan ID parfum terpilih ke asisten melalui Laravel.
async function askQuestion(payload, signal) {
  const { data } = await apiClient.post('/chatbot', payload, { signal, timeout: 40000 })
  if (!data?.answer) throw new Error('Jawaban belum tersedia. Silakan coba lagi.')
  return data
}

// eslint-disable-next-line react-refresh/only-export-components
export const ChatContext = createContext(null)
const chatApi = { askQuestion }

// Sediakan akses chatbot tanpa menyimpan riwayat antar pengguna di cache bersama.
export function ChatProvider({ children }) {
  return <ChatContext.Provider value={chatApi}>{children}</ChatContext.Provider>
}
