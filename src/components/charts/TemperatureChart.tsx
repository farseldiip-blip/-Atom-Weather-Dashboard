import { Card } from '@/components/ui/Card'
import { useWeatherContext } from '@/context/WeatherContext'
import { useSettingsContext } from '@/context/SettingsProvider'
import { formatTempValue } from '@/utils'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts'

function getTempUnitLabel(unit: 'celsius' | 'fahrenheit') {
  return unit === 'celsius' ? '°C' : '°F'
}

export function TemperatureChart() {
  const { data, timezoneOffset } = useWeatherContext()
  const { settings } = useSettingsContext()

  if (!data) return null

  const unitLabel = getTempUnitLabel(settings.temperature_unit)

  const chartData = data.hourly.slice(0, 8).map((h) => ({
    time: new Date((h.dt + timezoneOffset) * 1000).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'UTC',
    }),
    temp: formatTempValue(h.temp, settings.temperature_unit),
    feels_like: formatTempValue(h.feels_like, settings.temperature_unit),
  }))

  return (
    <Card variant="glass" padding="md">
      <h3 className="text-silver text-xs font-medium uppercase tracking-wider mb-4 font-[family-name:var(--font-body)]">
        Temperature
      </h3>
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--color-amber-warm)" stopOpacity={0.3} />
                <stop offset="100%" stopColor="var(--color-amber-warm)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="feelsGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--color-rain-blue)" stopOpacity={0.15} />
                <stop offset="100%" stopColor="var(--color-rain-blue)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(255,255,255,0.03)"
              vertical={false}
            />
            <XAxis
              dataKey="time"
              tick={{ fill: 'var(--color-silver)', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: 'var(--color-silver)', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `${v}${unitLabel}`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(11, 17, 32, 0.9)',
                border: '1px solid rgba(148, 163, 184, 0.1)',
                borderRadius: '12px',
                color: 'white',
                fontSize: '12px',
                fontFamily: 'var(--font-body)',
              }}
              formatter={(value, name) => [
                `${value}${unitLabel}`,
                name === 'temp' ? 'Temperature' : 'Feels like',
              ]}
              labelStyle={{ color: 'var(--color-silver)', fontSize: '10px' }}
            />
            <Area
              type="monotone"
              dataKey="temp"
              stroke="var(--color-amber-warm)"
              strokeWidth={2}
              fill="url(#tempGradient)"
              dot={false}
              activeDot={{ r: 4, fill: 'var(--color-amber-warm)' }}
            />
            <Area
              type="monotone"
              dataKey="feels_like"
              stroke="var(--color-rain-blue)"
              strokeWidth={1.5}
              strokeDasharray="4 4"
              fill="url(#feelsGradient)"
              dot={false}
              activeDot={{ r: 3, fill: 'var(--color-rain-blue)' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="flex items-center gap-4 mt-2">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-0.5 bg-amber-warm rounded-full" />
          <span className="text-[10px] text-silver">Temperature</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-0.5 bg-rain-blue rounded-full border-dashed" />
          <span className="text-[10px] text-silver">Feels like</span>
        </div>
      </div>
    </Card>
  )
}
