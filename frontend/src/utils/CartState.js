import { createContext, useContext } from 'react'

// Konteks state cart lokal, wishlist, dan perbandingan.
export const StoreContext = createContext(null)
export const useStore = () => useContext(StoreContext)
