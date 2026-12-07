import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { AuthProvider } from './utils/AuthProvider.jsx'
import { ProductProvider } from './utils/ProductContext.jsx'
import { CategoryProvider } from './utils/CategoryContext.jsx'

// Sediakan satu cache React Query untuk seluruh aplikasi.
const queryClient = new QueryClient()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ProductProvider>
          <CategoryProvider>
            <BrowserRouter>
              <App />
            </BrowserRouter>
            <Toaster position="top-right" reverseOrder={false} />
          </CategoryProvider>
        </ProductProvider>
      </AuthProvider>
    </QueryClientProvider>
  </StrictMode>,
)
