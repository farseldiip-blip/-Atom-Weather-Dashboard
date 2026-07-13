import { ThemeProvider } from '@/context/ThemeProvider'
import { WeatherProvider } from '@/context/WeatherProvider'
import { SettingsProvider } from '@/context/SettingsProvider'
import { FavoritesProvider } from '@/context/FavoritesProvider'
import { Layout } from '@/components/layout/Layout'
import { WeatherBackground } from '@/components/weather/WeatherBackground'
import { CurrentWeather } from '@/components/weather/CurrentWeather'
import { HourlyForecast } from '@/components/weather/HourlyForecast'
import { DailyForecast } from '@/components/weather/DailyForecast'
import { SunTimes } from '@/components/weather/SunTimes'
import { AirQuality } from '@/components/weather/AirQuality'
import { WindCard } from '@/components/weather/WindCard'
import { FavoritesBar } from '@/components/weather/FavoritesBar'
import { TemperatureChart } from '@/components/charts/TemperatureChart'
import { HumidityChart } from '@/components/charts/HumidityChart'
import { WindChart } from '@/components/charts/WindChart'
import { RainChart } from '@/components/charts/RainChart'
import { WeatherCardSkeleton, ForecastSkeleton } from '@/components/ui/Skeleton'
import { useWeatherContext } from '@/context/WeatherContext'
import { StaggerContainer, FadeInItem, HeroReveal } from '@/animations/FadeIn'

function Dashboard() {
  const { loading, error } = useWeatherContext()

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <HeroReveal>
          <div className="glass rounded-[var(--radius-card)] p-8 text-center max-w-md">
            <p className="text-white text-lg font-medium font-[family-name:var(--font-display)] mb-2">
              Unable to load weather
            </p>
            <p className="text-silver text-sm">{error}</p>
          </div>
        </HeroReveal>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <WeatherCardSkeleton />
        <ForecastSkeleton />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <ForecastSkeleton />
          <ForecastSkeleton />
        </div>
      </div>
    )
  }

  return (
    <StaggerContainer>
      <FadeInItem className="space-y-4">
        <FavoritesBar />
      </FadeInItem>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left column - Main weather */}
        <div className="lg:col-span-2 space-y-4">
          <FadeInItem>
            <CurrentWeather />
          </FadeInItem>
          <FadeInItem>
            <HourlyForecast />
          </FadeInItem>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FadeInItem>
              <TemperatureChart />
            </FadeInItem>
            <FadeInItem>
              <RainChart />
            </FadeInItem>
          </div>
        </div>

        {/* Right column - Details */}
        <div className="space-y-4">
          <FadeInItem>
            <DailyForecast />
          </FadeInItem>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
            <FadeInItem>
              <SunTimes />
            </FadeInItem>
            <FadeInItem>
              <WindCard />
            </FadeInItem>
            <FadeInItem>
              <AirQuality />
            </FadeInItem>
          </div>
        </div>
      </div>

      {/* Bottom charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FadeInItem>
          <HumidityChart />
        </FadeInItem>
        <FadeInItem>
          <WindChart />
        </FadeInItem>
      </div>
    </StaggerContainer>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <SettingsProvider>
        <WeatherProvider>
          <FavoritesProvider>
            <WeatherBackground />
            <Layout>
              <Dashboard />
            </Layout>
          </FavoritesProvider>
        </WeatherProvider>
      </SettingsProvider>
    </ThemeProvider>
  )
}
