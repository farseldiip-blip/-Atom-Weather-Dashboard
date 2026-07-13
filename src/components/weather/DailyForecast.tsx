import { useMemo } from 'react'
import { Card } from '@/components/ui/Card'
import { useWeatherContext } from '@/context/WeatherContext'
import { useSettingsContext } from '@/context/SettingsProvider'
import { formatTemp } from '@/utils'

function WeatherIcon({ emoji, description }: { emoji: string; description: string }) {
  return (
    <span className="text-xl leading-none flex-shrink-0" role="img" aria-label={description}>
      {emoji}
    </span>
  )
}

export function DailyForecast() {
  const { data, timezoneOffset } = useWeatherContext()
  const { settings } = useSettingsContext()

  const tempRange = useMemo(() => {
    if (!data) return { globalMin: 0, globalMax: 40 }
    const mins = data.daily.map((d) => d.temp_min)
    const maxs = data.daily.map((d) => d.temp_max)
    return {
      globalMin: Math.min(...mins),
      globalMax: Math.max(...maxs),
    }
  }, [data])

  if (!data) return null

  const rangeSpan = tempRange.globalMax - tempRange.globalMin || 1

  return (
    <Card variant="glass" padding="md">
      <h3 className="text-silver text-xs font-medium uppercase tracking-wider mb-4 font-[family-name:var(--font-body)]">
        7-day forecast
      </h3>
      <div className="space-y-1">
        {data.daily.map((day, i) => {
          const isToday = i === 0
          const leftPct = ((day.temp_min - tempRange.globalMin) / rangeSpan) * 100
          const widthPct = ((day.temp_max - day.temp_min) / rangeSpan) * 100
          return (
            <div
              key={day.dt}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors ${
                isToday ? 'bg-white/5' : 'hover:bg-white/3'
              }`}
            >
              <span
                className={`w-12 text-xs font-medium flex-shrink-0 ${
                  isToday ? 'text-white' : 'text-silver'
                }`}
              >
                {isToday ? 'Today' : new Date((day.dt + timezoneOffset) * 1000).toLocaleDateString('en-US', {
                  weekday: 'short',
                  timeZone: 'UTC',
                })}
              </span>
              <WeatherIcon emoji={day.condition.icon} description={day.condition.description} />
              <span className="text-silver text-xs font-[family-name:var(--font-mono)] tabular-nums w-10 text-right flex-shrink-0">
                {formatTemp(day.temp_min, settings.temperature_unit)}
              </span>
              <div className="flex-1 mx-2 h-1 bg-white/5 rounded-full overflow-hidden relative min-w-[60px]">
                <div
                  className="absolute h-full rounded-full bg-gradient-to-r from-rain-blue via-amber-warm to-danger"
                  style={{
                    left: `${leftPct}%`,
                    width: `${Math.max(widthPct, 4)}%`,
                  }}
                />
              </div>
              <span className="text-white text-xs font-medium font-[family-name:var(--font-mono)] tabular-nums w-10 text-right flex-shrink-0">
                {formatTemp(day.temp_max, settings.temperature_unit)}
              </span>
              {day.pop > 0.1 && (
                <span className="text-rain-blue text-[10px] font-medium w-8 text-right flex-shrink-0">
                  {Math.round(day.pop * 100)}%
                </span>
              )}
            </div>
          )
        })}
      </div>
    </Card>
  )
}
