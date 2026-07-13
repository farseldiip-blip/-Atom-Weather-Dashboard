import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { useWeatherContext } from '@/context/WeatherContext'
import { AQI_LEVELS } from '@/constants'
import { Wind } from 'lucide-react'

export function AirQuality() {
  const { data } = useWeatherContext()

  if (!data) return null

  const { air_quality } = data
  const aqiInfo = AQI_LEVELS.find((l) => l.min <= air_quality.aqi && l.max >= air_quality.aqi) || AQI_LEVELS[0]

  return (
    <Card variant="glass" padding="md">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-silver text-xs font-medium uppercase tracking-wider font-[family-name:var(--font-body)]">
          Air quality
        </h3>
        <Badge variant={air_quality.aqi <= 2 ? 'success' : air_quality.aqi <= 3 ? 'warning' : 'danger'}>
          {aqiInfo.label}
        </Badge>
      </div>

      <div className="flex items-center gap-3 mb-4">
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center"
          style={{ backgroundColor: `${aqiInfo.color}15` }}
        >
          <Wind size={20} style={{ color: aqiInfo.color }} />
        </div>
        <div>
          <p className="text-3xl font-bold text-white font-[family-name:var(--font-display)] tabular-nums">
            {air_quality.aqi}
          </p>
          <p className="text-silver text-xs">Air Quality Index</p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2">
        <PollutantItem label="PM2.5" value={air_quality.pm2_5} unit="μg/m³" />
        <PollutantItem label="PM10" value={air_quality.pm10} unit="μg/m³" />
        <PollutantItem label="O₃" value={air_quality.o3} unit="μg/m³" />
        <PollutantItem label="NO₂" value={air_quality.no2} unit="μg/m³" />
      </div>
    </Card>
  )
}

function PollutantItem({
  label,
  value,
  unit,
}: {
  label: string
  value: number
  unit: string
}) {
  return (
    <div className="glass-light rounded-lg p-2 text-center">
      <p className="text-[10px] text-silver uppercase tracking-wider mb-1">{label}</p>
      <p className="text-white text-xs font-medium font-[family-name:var(--font-mono)] tabular-nums">
        {value.toFixed(1)}
      </p>
      <p className="text-silver/50 text-[9px]">{unit}</p>
    </div>
  )
}
