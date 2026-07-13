import { Card } from '@/components/ui/Card'
import { useFavoritesContext } from '@/context/FavoritesProvider'
import { useWeatherContext } from '@/context/WeatherContext'
import { Star, X } from 'lucide-react'

export function FavoritesBar() {
  const { favorites, removeFavorite } = useFavoritesContext()
  const { setCity } = useWeatherContext()

  if (favorites.length === 0) return null

  return (
    <Card variant="glass" padding="sm">
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <Star size={14} className="text-amber-warm flex-shrink-0" />
        {favorites.map((fav) => (
          <div
            key={`${fav.lat}-${fav.lon}`}
            className="flex items-center gap-1 flex-shrink-0"
          >
            <button
              onClick={() => setCity({ name: fav.name, country: fav.country, country_code: fav.country_code || '', lat: fav.lat, lon: fav.lon })}
              className="px-3 py-1.5 text-xs text-silver-light hover:text-white hover:bg-white/5 rounded-lg transition-colors font-[family-name:var(--font-body)]"
            >
              {fav.name}
            </button>
            <button
              onClick={() => removeFavorite(fav.lat, fav.lon)}
              className="text-silver/30 hover:text-danger transition-colors p-0.5"
              aria-label={`Remove ${fav.name} from favorites`}
            >
              <X size={10} />
            </button>
          </div>
        ))}
      </div>
    </Card>
  )
}
