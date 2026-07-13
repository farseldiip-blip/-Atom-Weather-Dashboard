import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'
import type { FavoriteCity } from '@/types'
import {
  getFavorites,
  addFavorite as addFavoriteStorage,
  removeFavorite as removeFavoriteStorage,
} from '@/utils/storage'

interface FavoritesContextType {
  favorites: FavoriteCity[]
  isFavorite: (lat: number, lon: number) => boolean
  addFavorite: (city: FavoriteCity) => void
  removeFavorite: (lat: number, lon: number) => void
}

const FavoritesContext = createContext<FavoritesContextType | null>(null)

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState<FavoriteCity[]>(getFavorites)

  const addFavorite = useCallback((city: FavoriteCity) => {
    setFavorites(addFavoriteStorage(city))
  }, [])

  const removeFavorite = useCallback((lat: number, lon: number) => {
    setFavorites(removeFavoriteStorage(lat, lon))
  }, [])

  const isFavorite = useCallback(
    (lat: number, lon: number) => {
      return favorites.some(
        (f) => Math.abs(f.lat - lat) < 0.01 && Math.abs(f.lon - lon) < 0.01
      )
    },
    [favorites]
  )

  return (
    <FavoritesContext.Provider value={{ favorites, isFavorite, addFavorite, removeFavorite }}>
      {children}
    </FavoritesContext.Provider>
  )
}

export function useFavoritesContext(): FavoritesContextType {
  const ctx = useContext(FavoritesContext)
  if (!ctx) throw new Error('useFavoritesContext must be used within FavoritesProvider')
  return ctx
}
