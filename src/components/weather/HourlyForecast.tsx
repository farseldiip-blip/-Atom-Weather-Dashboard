
import { Card } from '@/components/ui/Card'
import { useWeatherContext } from '@/context/WeatherContext'
import { useSettingsContext } from '@/context/SettingsProvider'
import { formatTemp } from '@/utils'

function WeatherIcon({ emoji, description }: { emoji: string; description: string }) {
  return (
    <span className="text-2xl leading-none" role="img" aria-label={description}>
      {emoji}
    </span>
  )
}

export function HourlyForecast() {
  const { data, timezoneOffset } = useWeatherContext()
  const { settings } = useSettingsContext()

  if (!data) return null

  return (
    <Card variant="glass" padding="md">
      <h3 className="text-silver text-xs font-medium uppercase tracking-wider mb-4 font-[family-name:var(--font-body)]">
        Hourly forecast
      </h3>
      <div className="flex gap-1 overflow-x-auto pb-2 -mx-1 px-1">
        {data.hourly.map((hour, i) => {
          const isNow = i === 0
          return (
            <div
              key={hour.dt}
              className={`flex-shrink-0 flex flex-col items-center gap-2 px-3 py-3 rounded-xl transition-colors ${
                isNow ? 'bg-white/8' : 'hover:bg-white/4'
              }`}
            >
              <span
                className={`text-xs font-medium ${
                  isNow ? 'text-white' : 'text-silver'
                }`}
              >
                {isNow ? 'Now' : new Date((hour.dt + timezoneOffset) * 1000).toLocaleTimeString('en-US', {
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: false,
                  timeZone: 'UTC',
                })}
              </span>
              <WeatherIcon emoji={hour.condition.icon} description={hour.condition.description} />
              <span className="text-white text-sm font-medium font-[family-name:var(--font-mono)] tabular-nums">
                {formatTemp(hour.temp, settings.temperature_unit)}
              </span>
              {hour.pop > 0.1 && (
                <span className="text-rain-blue text-[10px] font-medium">
                  {Math.round(hour.pop * 100)}%
                </span>
              )}
            </div>
          )
        })}
      </div>
    </Card>
  )
}
