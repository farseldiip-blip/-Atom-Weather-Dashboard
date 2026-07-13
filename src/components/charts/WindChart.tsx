import { Card } from '@/components/ui/Card'
import { useWeatherContext } from '@/context/WeatherContext'
import { useSettingsContext } from '@/context/SettingsProvider'
import { convertSpeed, formatTime, formatSpeedLabel } from '@/utils'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts'

export function WindChart() {
  const { data, timezoneOffset } = useWeatherContext()
  const { settings } = useSettingsContext()

  if (!data) return null

  const unitLabel = formatSpeedLabel(settings.wind_speed_unit)

  const chartData = data.hourly.slice(0, 8).map((h) => ({
    time: formatTime(h.dt, timezoneOffset),
    speed: Math.round(convertSpeed(h.wind_speed, settings.wind_speed_unit)),
  }))

  return (
    <Card variant="glass" padding="md">
      <h3 className="text-silver text-xs font-medium uppercase tracking-wider mb-4 font-[family-name:var(--font-body)]">
        Wind speed
      </h3>
      <div className="h-40">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="windGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--color-frost-cyan)" stopOpacity={0.3} />
                <stop offset="100%" stopColor="var(--color-frost-cyan)" stopOpacity={0} />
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
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(11, 17, 32, 0.9)',
                border: '1px solid rgba(148, 163, 184, 0.1)',
                borderRadius: '12px',
                color: 'white',
                fontSize: '12px',
              }}
              formatter={(value) => [`${value} ${unitLabel}`, 'Wind speed']}
              cursor={{ stroke: 'rgba(255,255,255,0.05)' }}
            />
            <Area
              type="monotone"
              dataKey="speed"
              stroke="var(--color-frost-cyan)"
              strokeWidth={2}
              fill="url(#windGradient)"
              dot={false}
              activeDot={{ r: 4, fill: 'var(--color-frost-cyan)' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}
