import { useState, useCallback, useRef, useEffect } from 'react'
import { searchCities } from '@/api/weather'
import type { City } from '@/types'

export function useSearch() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<City[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState<number>(-1)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const search = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setResults([])
      setIsOpen(false)
      return
    }

    setLoading(true)
    setError(null)

    try {
      const cities = await searchCities(searchQuery)
      setResults(cities)
      setIsOpen(cities.length > 0)
      setSelectedIndex(-1)
    } catch {
      setError('Search failed. Please try again.')
      setResults([])
    } finally {
      setLoading(false)
    }
  }, [])

  const debouncedSearch = useCallback(
    (value: string) => {
      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => search(value), 300)
    },
    [search]
  )

  const handleQueryChange = useCallback(
    (value: string) => {
      setQuery(value)
      debouncedSearch(value)
    },
    [debouncedSearch]
  )

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (!isOpen) return

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault()
          setSelectedIndex((prev) =>
            prev < results.length - 1 ? prev + 1 : 0
          )
          break
        case 'ArrowUp':
          e.preventDefault()
          setSelectedIndex((prev) =>
            prev > 0 ? prev - 1 : results.length - 1
          )
          break
        case 'Enter':
          e.preventDefault()
          if (selectedIndex >= 0 && results[selectedIndex]) {
            return results[selectedIndex]
          }
          break
        case 'Escape':
          setIsOpen(false)
          setSelectedIndex(-1)
          break
      }
      return null
    },
    [isOpen, results, selectedIndex]
  )

  const selectCity = useCallback((city: City) => {
    setQuery(city.name)
    setIsOpen(false)
    setSelectedIndex(-1)
    return city
  }, [])

  const close = useCallback(() => {
    setIsOpen(false)
    setSelectedIndex(-1)
  }, [])

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  return {
    query,
    results,
    loading,
    error,
    isOpen,
    selectedIndex,
    inputRef,
    listRef,
    handleQueryChange,
    handleKeyDown,
    selectCity,
    close,
    setIsOpen,
  }
}
