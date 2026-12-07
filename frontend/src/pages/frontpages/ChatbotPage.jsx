import { ChatProvider } from '../../utils/ChatContext'
import { useContext } from 'react'
import { StoreContext } from '../../utils/CartState'
import ChatWorkspace from '../../components/user/ChatWorkspace'

// Hubungkan pilihan perbandingan dari detail produk dengan percakapan.
export default function ChatbotPage({ initialCompare = false }) {
  const { compareProducts, toggleCompare, removeCompare } = useContext(StoreContext)
  return <ChatProvider><ChatWorkspace initialCompare={initialCompare} compareProducts={compareProducts} onToggleCompare={toggleCompare} onRemoveCompare={removeCompare} /></ChatProvider>
}
