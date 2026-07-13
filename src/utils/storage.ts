import type { FavoriteCity, SearchHistory, AppSettings } from '@/types'
import { STORAGE_KEYS, MAX_FAVORITES, MAX_SEARCH_HISTORY, COUNTRY_CODE_MAP, type DetectedLocation } from '@/constants'

function safeGet<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function safeSet(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage full or unavailable
  }
}

export function getFavorites(): FavoriteCity[] {
  const favorites = safeGet<FavoriteCity[]>(STORAGE_KEYS.FAVORITES, [])
  let changed = false
  const migrated = favorites.map((f) => {
    const updated = { ...f }
    if (!updated.country_code && updated.country && updated.country.length === 2) {
      updated.country_code = updated.country
      updated.country = COUNTRY_CODE_MAP[updated.country] || updated.country
      changed = true
    }
    if (!updated.country_code) {
      updated.country_code = ''
      changed = true
    }
    return updated
  })
  if (changed) safeSet(STORAGE_KEYS.FAVORITES, migrated)
  return migrated
}

export function addFavorite(city: FavoriteCity): FavoriteCity[] {
  const favorites = getFavorites()
  const exists = favorites.some(
    (f) => Math.abs(f.lat - city.lat) < 0.01 && Math.abs(f.lon - city.lon) < 0.01
  )
  if (exists) return favorites
  const updated = [city, ...favorites].slice(0, MAX_FAVORITES)
  safeSet(STORAGE_KEYS.FAVORITES, updated)
  return updated
}

export function removeFavorite(lat: number, lon: number): FavoriteCity[] {
  const favorites = getFavorites().filter(
    (f) => !(Math.abs(f.lat - lat) < 0.01 && Math.abs(f.lon - lon) < 0.01)
  )
  safeSet(STORAGE_KEYS.FAVORITES, favorites)
  return favorites
}

export function isFavorite(lat: number, lon: number): boolean {
  return getFavorites().some(
    (f) => Math.abs(f.lat - lat) < 0.01 && Math.abs(f.lon - lon) < 0.01
  )
}

export function getSearchHistory(): SearchHistory[] {
  return safeGet<SearchHistory[]>(STORAGE_KEYS.SEARCH_HISTORY, [])
}

export function addSearchHistory(query: string): SearchHistory[] {
  const history = getSearchHistory().filter((h) => h.query !== query)
  const updated = [{ query, timestamp: Date.now() }, ...history].slice(0, MAX_SEARCH_HISTORY)
  safeSet(STORAGE_KEYS.SEARCH_HISTORY, updated)
  return updated
}

export function clearSearchHistory(): void {
  safeSet(STORAGE_KEYS.SEARCH_HISTORY, [])
}

export function getSettings(): AppSettings {
  return safeGet<AppSettings>(STORAGE_KEYS.SETTINGS, {
    temperature_unit: 'celsius',
    wind_speed_unit: 'ms',
    theme: 'dark',
  })
}

export function saveSettings(settings: AppSettings): void {
  safeSet(STORAGE_KEYS.SETTINGS, settings)
}

export function getDetectedLocation(): DetectedLocation | null {
  return safeGet<DetectedLocation | null>(STORAGE_KEYS.DETECTED_LOCATION, null)
}

export function saveDetectedLocation(location: DetectedLocation): void {
  safeSet(STORAGE_KEYS.DETECTED_LOCATION, location)
}

export function clearDetectedLocation(): void {
  safeSet(STORAGE_KEYS.DETECTED_LOCATION, null)
}
