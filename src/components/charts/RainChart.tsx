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
} from 'recharts'

export function RainChart() {
  const { data, timezoneOffset } = useWeatherContext()

  if (!data) return null

  const chartData = data.hourly.slice(0, 8).map((h) => ({
    time: formatTime(h.dt, timezoneOffset),
    pop: Math.round(h.pop * 100),
  }))

  return (
    <Card variant="glass" padding="md">
      <h3 className="text-silver text-xs font-medium uppercase tracking-wider mb-4 font-[family-name:var(--font-body)]">
        Rain probability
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
              formatter={(value) => [`${value}%`, 'Chance of rain']}
              cursor={{ fill: 'rgba(255,255,255,0.03)' }}
            />
            <Bar
              dataKey="pop"
              radius={[4, 4, 0, 0]}
              maxBarSize={24}
              fill="var(--color-rain-blue)"
              fillOpacity={0.6}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}
