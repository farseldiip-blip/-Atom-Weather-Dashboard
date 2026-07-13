import { Card } from '@/components/ui/Card'
import { useWeatherContext } from '@/context/WeatherContext'
import { useSettingsContext } from '@/context/SettingsProvider'
import { formatSpeed, getWindDirection } from '@/utils'
import { Navigation } from 'lucide-react'

export function WindCard() {
  const { data } = useWeatherContext()
  const { settings } = useSettingsContext()

  if (!data) return null

  const { current } = data

  return (
    <Card variant="glass" padding="md">
      <h3 className="text-silver text-xs font-medium uppercase tracking-wider mb-4 font-[family-name:var(--font-body)]">
        Wind
      </h3>
      <div className="flex items-center gap-4">
        <div className="relative w-20 h-20 flex-shrink-0">
          <svg viewBox="0 0 100 100" className="w-full h-full">
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="rgba(255,255,255,0.05)"
              strokeWidth="2"
            />
            {['N', 'E', 'S', 'W'].map((dir, i) => {
              const angle = i * 90 - 90
              const rad = (angle * Math.PI) / 180
              const x = 50 + 40 * Math.cos(rad)
              const y = 50 + 40 * Math.sin(rad)
              return (
                <text
                  key={dir}
                  x={x}
                  y={y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="var(--color-silver)"
                  fontSize="8"
                  fontFamily="var(--font-body)"
                >
                  {dir}
                </text>
              )
            })}
            <g transform={`rotate(${current.wind_deg}, 50, 50)`}>
              <line
                x1="50"
                y1="15"
                x2="50"
                y2="50"
                stroke="var(--color-rain-blue)"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <polygon points="50,12 46,22 54,22" fill="var(--color-rain-blue)" />
            </g>
          </svg>
        </div>
        <div className="space-y-2">
          <div>
            <p className="text-[10px] text-silver uppercase tracking-wider">Speed</p>
            <p className="text-white text-lg font-bold font-[family-name:var(--font-display)] tabular-nums">
              {formatSpeed(current.wind_speed, settings.wind_speed_unit)}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-silver uppercase tracking-wider">Direction</p>
            <div className="flex items-center gap-1.5">
              <Navigation
                size={14}
                className="text-rain-blue transition-transform duration-300"
                style={{ transform: `rotate(${current.wind_deg}deg)` }}
              />
              <p className="text-white text-sm font-medium font-[family-name:var(--font-mono)]">
                {getWindDirection(current.wind_deg)} ({current.wind_deg}°)
              </p>
            </div>
          </div>
          {current.wind_gust && (
            <div>
              <p className="text-[10px] text-silver uppercase tracking-wider">Gust</p>
              <p className="text-white text-sm font-medium font-[family-name:var(--font-mono)] tabular-nums">
                {formatSpeed(current.wind_gust, settings.wind_speed_unit)}
              </p>
            </div>
          )}
        </div>
      </div>
    </Card>
  )
}
