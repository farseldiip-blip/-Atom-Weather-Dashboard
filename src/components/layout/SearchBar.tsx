import { useRef, useEffect, useMemo, useId } from 'react'
import { Search as SearchIcon, X, Clock, MapPin, Loader2, Star } from 'lucide-react'
import { useSearch } from '@/hooks/useSearch'
import { useWeatherContext } from '@/context/WeatherContext'
import { useFavoritesContext } from '@/context/FavoritesProvider'
import { addSearchHistory, getSearchHistory } from '@/utils/storage'
import type { City } from '@/types'

export function SearchBar() {
  const {
    query,
    results,
    loading,
    isOpen,
    selectedIndex,
    inputRef,
    listRef,
    handleQueryChange,
    handleKeyDown,
    selectCity,
    close,
    setIsOpen,
  } = useSearch()

  const { setCity } = useWeatherContext()
  const { favorites } = useFavoritesContext()
  const containerRef = useRef<HTMLDivElement>(null)
  const listboxId = useId()

  const history = useMemo(() => getSearchHistory(), []) // only on mount

  const handleSelect = (city: City) => {
    selectCity(city)
    setCity(city)
    addSearchHistory(city.name)
    close()
    inputRef.current?.blur()
  }

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        close()
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [close])

  const activeDescendant =
    selectedIndex >= 0 ? `${listboxId}-option-${selectedIndex}` : undefined

  return (
    <div ref={containerRef} className="relative w-full max-w-md">
      <div className="relative">
        <SearchIcon
          size={18}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-silver pointer-events-none"
        />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => handleQueryChange(e.target.value)}
          onKeyDown={(e) => {
            const result = handleKeyDown(e)
            if (result) handleSelect(result)
          }}
          onFocus={() => {
            if (results.length > 0 || history.length > 0 || favorites.length > 0) {
              setIsOpen(true)
            }
          }}
          placeholder="Search city..."
          className="w-full pl-10 pr-10 py-2.5 glass-light rounded-xl text-white text-sm placeholder:text-silver/50 focus:outline-none focus:ring-2 focus:ring-rain-blue/30 transition-all font-[family-name:var(--font-body)]"
          aria-label="Search for a city"
          aria-expanded={isOpen}
          aria-autocomplete="list"
          aria-controls={isOpen ? listboxId : undefined}
          aria-activedescendant={activeDescendant}
          role="combobox"
        />
        {query && (
          <button
            onClick={() => {
              handleQueryChange('')
              inputRef.current?.focus()
            }}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-silver hover:text-white transition-colors"
            aria-label="Clear search"
          >
            <X size={16} />
          </button>
        )}
        {loading && !query && (
          <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
            <Loader2 size={16} className="text-silver animate-spin" />
          </div>
        )}
      </div>

      {isOpen && (
        <div
          ref={listRef}
          id={listboxId}
          role="listbox"
          className="absolute top-full mt-2 w-full glass rounded-xl overflow-hidden z-50 shadow-2xl"
        >
          {/* Favorites */}
          {!query && favorites.length > 0 && (
            <div className="p-2">
              <p className="px-2 py-1 text-[10px] text-silver uppercase tracking-wider font-medium">
                Favorites
              </p>
              {favorites.slice(0, 5).map((fav) => (
                <button
                  key={`fav-${fav.lat}-${fav.lon}`}
                  onClick={() =>
                    handleSelect({
                      name: fav.name,
                      country: fav.country,
                      country_code: fav.country_code || '',
                      lat: fav.lat,
                      lon: fav.lon,
                    })
                  }
                  className="w-full flex items-center gap-2.5 px-2 py-2 rounded-lg text-left hover:bg-white/5 transition-colors"
                  role="option"
                >
                  <Star size={14} className="text-amber-warm flex-shrink-0" />
                  <span className="text-white text-sm">{fav.name}</span>
                  <span className="text-silver text-xs">{fav.country}</span>
                </button>
              ))}
            </div>
          )}

          {/* Recent */}
          {!query && history.length > 0 && (
            <div className={`p-2 ${favorites.length > 0 ? 'border-t border-white/5' : ''}`}>
              <p className="px-2 py-1 text-[10px] text-silver uppercase tracking-wider font-medium">
                Recent
              </p>
              {history.slice(0, 5).map((h) => (
                <button
                  key={`hist-${h.query}`}
                  onClick={() => handleQueryChange(h.query)}
                  className="w-full flex items-center gap-2.5 px-2 py-2 rounded-lg text-left hover:bg-white/5 transition-colors"
                  role="option"
                >
                  <Clock size={14} className="text-silver flex-shrink-0" />
                  <span className="text-white text-sm">{h.query}</span>
                </button>
              ))}
            </div>
          )}

          {/* Results */}
          {results.length > 0 && (
            <div className={`p-2 ${(favorites.length > 0 || (!query && history.length > 0)) ? 'border-t border-white/5' : ''}`}>
              {query && (
                <p className="px-2 py-1 text-[10px] text-silver uppercase tracking-wider font-medium">
                  Results
                </p>
              )}
              {results.map((city, i) => (
                <button
                  key={`${city.lat}-${city.lon}`}
                  id={`${listboxId}-option-${i}`}
                  onClick={() => handleSelect(city)}
                  className={`w-full flex items-center gap-2.5 px-2 py-2 rounded-lg text-left transition-colors ${
                    i === selectedIndex ? 'bg-white/10' : 'hover:bg-white/5'
                  }`}
                  role="option"
                  aria-selected={i === selectedIndex}
                >
                  <MapPin size={14} className="text-rain-blue flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <span className="text-white text-sm">{city.name}</span>
                    {city.state && (
                      <span className="text-silver text-xs ml-1">{city.state}</span>
                    )}
                  </div>
                  <span className="text-silver text-xs">{city.country}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
