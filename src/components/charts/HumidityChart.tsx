import { Card } from '@/components/ui/Card'
import { useWeatherContext } from '@/context/WeatherContext'
import { formatTime } from '@/utils'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from 'recharts'

export function HumidityChart() {
  const { data, timezoneOffset } = useWeatherContext()

  if (!data) return null

  const chartData = data.hourly.slice(0, 8).map((h) => ({
    time: formatTime(h.dt, timezoneOffset),
    humidity: Math.round(h.humidity),
  }))

  return (
    <Card variant="glass" padding="md">
      <h3 className="text-silver text-xs font-medium uppercase tracking-wider mb-4 font-[family-name:var(--font-body)]">
        Humidity
      </h3>
      <div className="h-40">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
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
              domain={[0, 100]}
              tickFormatter={(v) => `${v}%`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(11, 17, 32, 0.9)',
                border: '1px solid rgba(148, 163, 184, 0.1)',
                borderRadius: '12px',
                color: 'white',
                fontSize: '12px',
              }}
              formatter={(value) => [`${value}%`, 'Humidity']}
              cursor={{ fill: 'rgba(255,255,255,0.03)' }}
            />
            <Bar dataKey="humidity" radius={[4, 4, 0, 0]} maxBarSize={24}>
              {chartData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={
                    entry.humidity > 70
                      ? 'var(--color-rain-blue)'
                      : entry.humidity > 40
                        ? 'var(--color-frost-cyan)'
                        : 'var(--color-amber-warm)'
                  }
                  fillOpacity={0.7}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}
