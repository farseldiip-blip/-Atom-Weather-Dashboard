import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { useWeatherContext } from '@/context/WeatherContext'
import { useSettingsContext } from '@/context/SettingsProvider'
import { useFavoritesContext } from '@/context/FavoritesProvider'
import { formatTemp, convertTemp, formatSpeed, getWindDirection, formatVisibility } from '@/utils'
import { Star } from 'lucide-react'
import {
  Droplets,
  Wind,
  Eye,
  Gauge,
  Thermometer,
  Sun,
} from 'lucide-react'

export function CurrentWeather() {
  const { data, weatherTheme } = useWeatherContext()
  const { settings } = useSettingsContext()
  const { isFavorite, addFavorite, removeFavorite } = useFavoritesContext()

  if (!data) return null

  const { current, city } = data
  const conditionLabel = current.condition.description
    .split(' ')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')

  const fav = isFavorite(city.lat, city.lon)

  return (
    <Card variant="glass" padding="lg" className="relative overflow-hidden">
      {/* Ambient glow */}
      <div
        className="absolute -top-20 -right-20 w-60 h-60 rounded-full blur-[100px] opacity-30"
        style={{
          background:
            weatherTheme === 'sunny'
              ? 'var(--color-amber-warm)'
              : weatherTheme === 'rainy'
                ? 'var(--color-rain-blue)'
                : weatherTheme === 'snowy'
                  ? 'var(--color-frost-cyan)'
                  : weatherTheme === 'stormy'
                    ? 'var(--color-storm-violet)'
                    : 'var(--color-silver)',
        }}
      />

      <div className="relative z-10">
        <div className="flex items-start justify-between mb-1">
          <div>
            <h2 className="text-silver-light font-[family-name:var(--font-display)] text-lg font-medium tracking-tight">
              {city.name}
              {city.state ? `, ${city.state}` : ''}, {city.country}
            </h2>
            <p className="text-silver text-sm mt-0.5">{conditionLabel}</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={current.condition.id >= 51 && current.condition.id <= 82 ? 'info' : 'default'}>
              {current.condition.main}
            </Badge>
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                fav
                  ? removeFavorite(city.lat, city.lon)
                  : addFavorite({
                      name: city.name,
                      country: city.country,
                      country_code: city.country_code,
                      lat: city.lat,
                      lon: city.lon,
                      added_at: Date.now(),
                    })
              }
              aria-label={fav ? 'Remove from favorites' : 'Add to favorites'}
            >
              <Star
                size={16}
                className={fav ? 'fill-amber-warm text-amber-warm' : 'text-silver'}
              />
            </Button>
          </div>
        </div>

        <div className="mt-6 mb-6 flex items-start gap-4">
          <div className="font-[family-name:var(--font-display)] text-8xl font-bold tracking-tighter text-white leading-none tabular-nums">
            {Math.round(convertTemp(current.temp, settings.temperature_unit))}
            <span className="text-4xl text-silver-light align-top ml-1">°{settings.temperature_unit === 'celsius' ? 'C' : 'F'}</span>
          </div>
          <div className="mt-2 space-y-1.5 text-sm text-silver-light">
            <p>
              Feels like{' '}
              <span className="text-white font-medium">
                {formatTemp(current.feels_like, settings.temperature_unit)}
              </span>
            </p>
            <p>
              High{' '}
              <span className="text-white font-medium">
                {formatTemp(
                  data.daily[0]?.temp_max ?? current.temp,
                  settings.temperature_unit
                )}
              </span>{' '}
              · Low{' '}
              <span className="text-white font-medium">
                {formatTemp(
                  data.daily[0]?.temp_min ?? current.temp,
                  settings.temperature_unit
                )}
              </span>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <StatItem
            icon={<Droplets size={16} />}
            label="Humidity"
            value={`${current.humidity}%`}
          />
          <StatItem
            icon={<Wind size={16} />}
            label="Wind"
            value={`${formatSpeed(current.wind_speed, settings.wind_speed_unit)} ${getWindDirection(current.wind_deg)}`}
          />
          <StatItem
            icon={<Eye size={16} />}
            label="Visibility"
            value={formatVisibility(current.visibility)}
          />
          <StatItem
            icon={<Gauge size={16} />}
            label="Pressure"
            value={`${current.pressure} hPa`}
          />
          <StatItem
            icon={<Thermometer size={16} />}
            label="Feels Like"
            value={formatTemp(current.feels_like, settings.temperature_unit)}
          />
          <StatItem
            icon={<Sun size={16} />}
            label="UV Index"
            value={`${current.uvi}`}
          />
        </div>
      </div>
    </Card>
  )
}

function StatItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="glass-light rounded-xl p-3 space-y-1">
      <div className="flex items-center gap-1.5 text-silver text-xs">
        {icon}
        <span>{label}</span>
      </div>
      <p className="text-white text-sm font-medium font-[family-name:var(--font-mono)] tabular-nums">
        {value}
      </p>
    </div>
  )
}
