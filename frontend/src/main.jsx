import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import './index.css'
import App from './App.jsx'
import { AuthProvider } from './utils/AuthContext.jsx'
import { CategoryProvider } from './utils/CategoryContext.jsx'
import { ProductProvider } from './utils/ProductContext.jsx'
import { CartProvider } from './utils/CartContext.jsx'
import { OrderProvider } from './utils/OrderContext.jsx'

// Membuat satu instance QueryClient utama untuk seluruh aplikasi
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      {/* Membungkus aplikasi dengan QueryClientProvider, Context Provider, dan Toaster */}
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <CategoryProvider>
            <ProductProvider>
              <CartProvider>
                <OrderProvider>
                  <App />
                  <Toaster position="top-right" reverseOrder={false} />
                </OrderProvider>
              </CartProvider>
            </ProductProvider>
          </CategoryProvider>
        </AuthProvider>
      </QueryClientProvider>
    </BrowserRouter>
  </StrictMode>,
)
