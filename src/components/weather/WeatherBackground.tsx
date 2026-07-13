import { useMemo } from 'react'
import { useWeatherContext } from '@/context/WeatherContext'
import { useTheme } from '@/context/ThemeProvider'
import { getWeatherThemeColors } from '@/utils'
import type { WeatherTheme } from '@/types'

const lightGradients: Record<WeatherTheme, string> = {
  sunny: 'linear-gradient(135deg, #FEF3C7 0%, #FDE68A 30%, #F0F2F5 70%)',
  cloudy: 'linear-gradient(135deg, #E2E8F0 0%, #CBD5E1 30%, #F0F2F5 70%)',
  rainy: 'linear-gradient(135deg, #DBEAFE 0%, #BFDBFE 30%, #F0F2F5 70%)',
  snowy: 'linear-gradient(135deg, #CFFAFE 0%, #A5F3FC 30%, #F0F2F5 70%)',
  stormy: 'linear-gradient(135deg, #EDE9FE 0%, #DDD6FE 30%, #F0F2F5 70%)',
  night: 'linear-gradient(135deg, #E0E7FF 0%, #C7D2FE 30%, #F0F2F5 70%)',
  foggy: 'linear-gradient(135deg, #F3F4F6 0%, #E5E7EB 30%, #F0F2F5 70%)',
}

function seededRandom(seed: number): number {
  const x = Math.sin(seed) * 10000
  return x - Math.floor(x)
}

export function WeatherBackground() {
  const { weatherTheme } = useWeatherContext()
  const { isDark } = useTheme()
  const colors = getWeatherThemeColors(weatherTheme)

  const stars = useMemo(() =>
    Array.from({ length: 50 }, (_, i) => ({
      left: `${seededRandom(i * 7 + 1) * 100}%`,
      top: `${seededRandom(i * 13 + 2) * 60}%`,
      opacity: seededRandom(i * 19 + 3) * 0.5 + 0.1,
      delay: `${seededRandom(i * 23 + 4) * 4}s`,
      duration: `${2 + seededRandom(i * 29 + 5) * 4}s`,
    })),
    []
  )

  const rainDrops = useMemo(() =>
    Array.from({ length: 100 }, (_, i) => ({
      left: `${seededRandom(i * 11 + 10) * 100}%`,
      height: `${20 + seededRandom(i * 17 + 11) * 40}px`,
      animation: `rain-fall ${0.5 + seededRandom(i * 23 + 12) * 0.5}s linear infinite`,
      delay: `${seededRandom(i * 29 + 13) * 2}s`,
      opacity: 0.3 + seededRandom(i * 31 + 14) * 0.4,
    })),
    []
  )

  const snowFlakes = useMemo(() =>
    Array.from({ length: 60 }, (_, i) => ({
      left: `${seededRandom(i * 13 + 20) * 100}%`,
      top: `-${seededRandom(i * 19 + 21) * 10}%`,
      duration: `${3 + seededRandom(i * 23 + 22) * 4}s`,
      delay: `${seededRandom(i * 29 + 23) * 5}s`,
      opacity: 0.3 + seededRandom(i * 31 + 24) * 0.5,
      scale: 0.5 + seededRandom(i * 37 + 25),
    })),
    []
  )

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden">
      {/* Base gradient */}
      <div
        className="absolute inset-0 transition-all duration-[3000ms]"
        style={{ background: isDark ? colors.gradient : lightGradients[weatherTheme] }}
      />

      {/* Animated orb */}
      <div
        className="absolute top-1/4 right-1/4 w-96 h-96 rounded-full blur-[120px] opacity-20 animate-pulse-slow transition-colors duration-[3000ms]"
        style={{ backgroundColor: colors.accent }}
      />

      {/* Secondary orb */}
      <div
        className="absolute bottom-1/4 left-1/3 w-64 h-64 rounded-full blur-[100px] opacity-10 animate-float transition-colors duration-[3000ms]"
        style={{ backgroundColor: colors.accent }}
      />

      {/* Noise texture */}
      <div
        className="absolute inset-0 opacity-[0.015]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Stars (visible at night only, dark mode) */}
      {isDark && weatherTheme === 'night' && (
        <div className="absolute inset-0">
          {stars.map((star, i) => (
            <div
              key={i}
              className="absolute w-px h-px bg-white rounded-full animate-pulse-slow"
              style={{
                left: star.left,
                top: star.top,
                opacity: star.opacity,
                animationDelay: star.delay,
                animationDuration: star.duration,
              }}
            />
          ))}
        </div>
      )}

      {/* Rain effect (dark mode only) */}
      {isDark && weatherTheme === 'rainy' && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {rainDrops.map((drop, i) => (
            <div
              key={i}
              className="absolute w-px bg-gradient-to-b from-transparent via-rain-blue/30 to-transparent"
              style={{
                left: drop.left,
                height: drop.height,
                animation: drop.animation,
                animationDelay: drop.delay,
                opacity: drop.opacity,
              }}
            />
          ))}
        </div>
      )}

      {/* Snow effect (dark mode only) */}
      {isDark && weatherTheme === 'snowy' && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {snowFlakes.map((flake, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-white rounded-full animate-float"
              style={{
                left: flake.left,
                top: flake.top,
                animationDuration: flake.duration,
                animationDelay: flake.delay,
                opacity: flake.opacity,
                transform: `scale(${flake.scale})`,
              }}
            />
          ))}
        </div>
      )}
    </div>
  )
}
