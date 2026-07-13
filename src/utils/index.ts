import type { WeatherTheme, CurrentWeather } from '@/types'
import { WIND_DIRECTIONS } from '@/constants'

export function getWindDirection(deg: number): string {
  const index = Math.round(deg / 22.5) % 16
  return WIND_DIRECTIONS[index]
}

export function convertTemp(temp: number, unit: 'celsius' | 'fahrenheit'): number {
  if (unit === 'fahrenheit') return (temp * 9) / 5 + 32
  return temp
}

export function convertSpeed(speed: number, unit: 'ms' | 'kmh' | 'mph'): number {
  switch (unit) {
    case 'kmh':
      return speed * 3.6
    case 'mph':
      return speed * 2.237
    default:
      return speed
  }
}

export function formatTemp(temp: number, unit: 'celsius' | 'fahrenheit' = 'celsius'): string {
  return `${Math.round(convertTemp(temp, unit))}°${unit === 'celsius' ? 'C' : 'F'}`
}

export function formatTempValue(temp: number, unit: 'celsius' | 'fahrenheit' = 'celsius'): number {
  return Math.round(convertTemp(temp, unit))
}

export function formatSpeed(speed: number, unit: 'ms' | 'kmh' | 'mph' = 'ms'): string {
  const converted = convertSpeed(speed, unit)
  const labels: Record<string, string> = { ms: 'm/s', kmh: 'km/h', mph: 'mph' }
  return `${Math.round(converted)} ${labels[unit]}`
}

export function formatSpeedValue(speed: number, unit: 'ms' | 'kmh' | 'mph' = 'ms'): number {
  return Math.round(convertSpeed(speed, unit))
}

export function formatSpeedLabel(unit: 'ms' | 'kmh' | 'mph'): string {
  const labels: Record<string, string> = { ms: 'm/s', kmh: 'km/h', mph: 'mph' }
  return labels[unit]
}

export function formatPressure(hPa: number): string {
  return `${hPa} hPa`
}

export function formatVisibility(meters: number): string {
  if (meters >= 10000) return '10+ km'
  return `${(meters / 1000).toFixed(1)} km`
}

export function formatTime(timestamp: number, timezoneOffset: number = 0): string {
  const date = new Date((timestamp + timezoneOffset) * 1000)
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'UTC',
  })
}

export function formatDay(timestamp: number, timezoneOffset: number = 0): string {
  const date = new Date((timestamp + timezoneOffset) * 1000)
  return date.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' })
}

export function formatDate(timestamp: number, timezoneOffset: number = 0): string {
  const date = new Date((timestamp + timezoneOffset) * 1000)
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
}

export function isNightTime(current: CurrentWeather, timezoneOffset: number = 0): boolean {
  const now = current.dt + timezoneOffset
  const sunrise = current.sunrise + timezoneOffset
  const sunset = current.sunset + timezoneOffset
  return now < sunrise || now > sunset
}

export function getWeatherTheme(current: CurrentWeather, timezoneOffset: number = 0): WeatherTheme {
  const code = current.condition.id
  const night = isNightTime(current, timezoneOffset)

  if (code >= 95) return 'stormy'
  if (code >= 71 && code <= 77) return 'snowy'
  if (code >= 85 && code <= 86) return 'snowy'
  if (code >= 51 && code <= 67) return 'rainy'
  if (code >= 80 && code <= 82) return 'rainy'
  if (code >= 45 && code <= 48) return 'foggy'
  if (code === 0 || code === 1) return night ? 'night' : 'sunny'
  if (code === 2 || code === 3) return night ? 'night' : 'cloudy'
  return 'sunny'
}

export function getWeatherThemeColors(theme: WeatherTheme) {
  const themes: Record<WeatherTheme, { bg: string; gradient: string; accent: string; glow: string }> = {
    sunny: {
      bg: 'from-amber-950/40 via-orange-950/20 to-midnight',
      gradient: 'linear-gradient(135deg, #92400e 0%, #78350f 25%, #0B1120 60%)',
      accent: '#F59E0B',
      glow: 'rgba(245, 158, 11, 0.15)',
    },
    cloudy: {
      bg: 'from-slate-800/40 via-slate-900/30 to-midnight',
      gradient: 'linear-gradient(135deg, #334155 0%, #1E293B 40%, #0B1120 80%)',
      accent: '#94A3B8',
      glow: 'rgba(148, 163, 184, 0.1)',
    },
    rainy: {
      bg: 'from-blue-950/40 via-slate-900/30 to-midnight',
      gradient: 'linear-gradient(135deg, #1E3A5F 0%, #1E293B 40%, #0B1120 80%)',
      accent: '#3B82F6',
      glow: 'rgba(59, 130, 246, 0.12)',
    },
    snowy: {
      bg: 'from-cyan-950/30 via-slate-900/20 to-midnight',
      gradient: 'linear-gradient(135deg, #164E63 0%, #0F172A 40%, #0B1120 80%)',
      accent: '#06B6D4',
      glow: 'rgba(6, 182, 212, 0.12)',
    },
    stormy: {
      bg: 'from-violet-950/40 via-slate-900/30 to-midnight',
      gradient: 'linear-gradient(135deg, #4C1D95 0%, #1E293B 40%, #0B1120 80%)',
      accent: '#8B5CF6',
      glow: 'rgba(139, 92, 246, 0.15)',
    },
    night: {
      bg: 'from-indigo-950/40 via-slate-950/30 to-midnight',
      gradient: 'linear-gradient(135deg, #1E1B4B 0%, #0F172A 40%, #0B1120 80%)',
      accent: '#818CF8',
      glow: 'rgba(129, 140, 248, 0.1)',
    },
    foggy: {
      bg: 'from-gray-800/40 via-slate-900/30 to-midnight',
      gradient: 'linear-gradient(135deg, #374151 0%, #1F2937 40%, #0B1120 80%)',
      accent: '#9CA3AF',
      glow: 'rgba(156, 163, 175, 0.1)',
    },
  }
  return themes[theme]
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}
