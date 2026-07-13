import { Card } from '@/components/ui/Card'
import { useWeatherContext } from '@/context/WeatherContext'
import { formatTime } from '@/utils'
import { Sunrise, Sunset } from 'lucide-react'

export function SunTimes() {
  const { data, timezoneOffset } = useWeatherContext()

  if (!data) return null

  const { current } = data

  return (
    <Card variant="glass" padding="md">
      <h3 className="text-silver text-xs font-medium uppercase tracking-wider mb-4 font-[family-name:var(--font-body)]">
        Sunrise & sunset
      </h3>
      <div className="relative">
        <div className="h-24 relative overflow-hidden rounded-xl">
          <svg
            viewBox="0 0 200 80"
            className="w-full h-full"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="sunArc" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--color-amber-warm)" stopOpacity="0.6" />
                <stop offset="100%" stopColor="var(--color-amber-warm)" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M 0 70 Q 50 0, 100 10 Q 150 0, 200 70"
              fill="none"
              stroke="var(--color-amber-warm)"
              strokeWidth="1.5"
              strokeOpacity="0.3"
            />
            <path
              d="M 0 70 Q 50 0, 100 10 Q 150 0, 200 70 Z"
              fill="url(#sunArc)"
              opacity="0.1"
            />
            {(() => {
              const now = current.dt + timezoneOffset
              const sunrise = current.sunrise + timezoneOffset
              const sunset = current.sunset + timezoneOffset
              const dayLength = sunset - sunrise
              const progress = Math.max(0, Math.min(1, (now - sunrise) / dayLength))
              const x = progress * 200
              const y = 70 - Math.sin(progress * Math.PI) * 60
              return (
                <>
                  <circle cx={x} cy={y} r="4" fill="var(--color-amber-warm)" />
                  <circle cx={x} cy={y} r="8" fill="var(--color-amber-warm)" opacity="0.2" />
                </>
              )
            })()}
          </svg>
        </div>
        <div className="flex justify-between mt-3">
          <div className="flex items-center gap-2">
            <Sunrise size={16} className="text-amber-warm" />
            <div>
              <p className="text-[10px] text-silver uppercase tracking-wider">Sunrise</p>
              <p className="text-white text-sm font-medium font-[family-name:var(--font-mono)] tabular-nums">
                {formatTime(current.sunrise, timezoneOffset)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Sunset size={16} className="text-amber-warm" />
            <div>
              <p className="text-[10px] text-silver uppercase tracking-wider">Sunset</p>
              <p className="text-white text-sm font-medium font-[family-name:var(--font-mono)] tabular-nums">
                {formatTime(current.sunset, timezoneOffset)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </Card>
  )
}
