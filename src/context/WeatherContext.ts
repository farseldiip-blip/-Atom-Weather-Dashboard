import { createContext, useContext } from 'react'
import type { City, WeatherData, WeatherTheme } from '@/types'

export type LocationStatus = 'gps' | 'searched' | 'default'

interface WeatherContextType {
  data: WeatherData | null
  loading: boolean
  error: string | null
  weatherTheme: WeatherTheme
  timezoneOffset: number
  city: City
  locationStatus: LocationStatus
  detectingLocation: boolean
  setCity: (city: City) => void
  refresh: () => void
  detectLocation: () => void
}

export const WeatherContext = createContext<WeatherContextType | null>(null)

export function useWeatherContext(): WeatherContextType {
  const ctx = useContext(WeatherContext)
  if (!ctx) throw new Error('useWeatherContext must be used within WeatherProvider')
  return ctx
}
