import axios from 'axios'
import type {
  CurrentWeather,
  HourlyForecast,
  DailyForecast,
  AirQuality,
  City,
  WeatherData,
} from '@/types'
import {
  OPEN_METEO_BASE,
  GEO_METEO_BASE,
  AQ_METEO_BASE,
  WMO_ICONS,
  WMO_DESCRIPTIONS,
  WMO_MAIN,
  countryCodeToName,
} from '@/constants'

const api = axios.create({ timeout: 15000 })

function isoToUnix(iso: string): number {
  return Math.floor(new Date(iso).getTime() / 1000)
}

function dateToUnix(dateStr: string): number {
  return Math.floor(new Date(dateStr + 'T12:00:00Z').getTime() / 1000)
}

function mapCondition(wmoCode: number) {
  return {
    id: wmoCode,
    main: WMO_MAIN[wmoCode] ?? 'Unknown',
    description: WMO_DESCRIPTIONS[wmoCode] ?? 'Unknown',
    icon: WMO_ICONS[wmoCode] ?? '🌡️',
  }
}

function estimateVisibility(wmoCode: number): number {
  if (wmoCode <= 1) return 10000
  if (wmoCode <= 3) return 8000
  if (wmoCode >= 45 && wmoCode <= 48) return 2000
  if (wmoCode >= 51 && wmoCode <= 57) return 5000
  if (wmoCode >= 61 && wmoCode <= 67) return 4000
  if (wmoCode >= 71 && wmoCode <= 77) return 3000
  if (wmoCode >= 80 && wmoCode <= 82) return 4000
  if (wmoCode >= 85 && wmoCode <= 86) return 3000
  if (wmoCode >= 95) return 2000
  return 5000
}

export async function searchCities(query: string): Promise<City[]> {
  const res = await api.get(`${GEO_METEO_BASE}/search`, {
    params: { name: query, count: 10, language: 'en' },
  })

  if (!res.data.results) return []

  return res.data.results.map((item: Record<string, unknown>) => ({
    name: item.name as string,
    country: (item.country as string) || '',
    country_code: (item.country_code as string) || '',
    state: item.admin1 as string | undefined,
    lat: item.latitude as number,
    lon: item.longitude as number,
  }))
}

async function reverseGeocode(
  lat: number,
  lon: number
): Promise<City> {
  try {
    const res = await axios.get(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&zoom=10&addressdetails=1`,
      { timeout: 5000, headers: { 'User-Agent': 'AtmosWeather/1.0' } }
    )
    const addr = res.data.address
    const name = addr.city || addr.town || addr.village || addr.hamlet || addr.county || addr.state || ''
    if (!name) return fallbackCityFromCoords(lat, lon)

    const countryCode = (addr.country_code as string)?.toUpperCase() || ''
    const country = countryCodeToName(countryCode)

    return {
      name,
      country,
      country_code: countryCode,
      state: addr.state || undefined,
      lat,
      lon,
    }
  } catch {
    return fallbackCityFromCoords(lat, lon)
  }
}

function fallbackCityFromCoords(lat: number, lon: number): City {
  const latDir = lat >= 0 ? 'N' : 'S'
  const lonDir = lon >= 0 ? 'E' : 'W'
  const name = `${Math.abs(lat).toFixed(2)}°${latDir}, ${Math.abs(lon).toFixed(2)}°${lonDir}`
  return { name, country: '', country_code: '', lat, lon }
}

export async function fetchWeatherData(
  lat: number,
  lon: number,
  providedCity?: City
): Promise<WeatherData> {
  const [weatherRes, aqRes] = await Promise.all([
    api.get(`${OPEN_METEO_BASE}/forecast`, {
      params: {
        latitude: lat,
        longitude: lon,
        current: [
          'temperature_2m',
          'relative_humidity_2m',
          'apparent_temperature',
          'weather_code',
          'wind_speed_10m',
          'wind_direction_10m',
          'wind_gusts_10m',
          'pressure_msl',
          'cloud_cover',
          'surface_pressure',
        ].join(','),
        hourly: [
          'temperature_2m',
          'relative_humidity_2m',
          'apparent_temperature',
          'precipitation_probability',
          'weather_code',
          'wind_speed_10m',
          'wind_direction_10m',
          'cloud_cover',
          'surface_pressure',
        ].join(','),
        daily: [
          'weather_code',
          'temperature_2m_max',
          'temperature_2m_min',
          'apparent_temperature_max',
          'apparent_temperature_min',
          'sunrise',
          'sunset',
          'uv_index_max',
          'precipitation_probability_max',
          'wind_speed_10m_max',
          'wind_direction_10m_dominant',
        ].join(','),
        timezone: 'auto',
        forecast_days: 7,
      },
    }),
    api.get(`${AQ_METEO_BASE}/air-quality`, {
      params: {
        latitude: lat,
        longitude: lon,
        current: [
          'european_aqi',
          'pm10',
          'pm2_5',
          'carbon_monoxide',
          'nitrogen_dioxide',
          'sulphur_dioxide',
          'ozone',
        ].join(','),
      },
    }).catch(() => ({
      data: {
        current: {
          european_aqi: 0,
          pm10: 0,
          pm2_5: 0,
          carbon_monoxide: 0,
          nitrogen_dioxide: 0,
          sulphur_dioxide: 0,
          ozone: 0,
        },
      },
    })),
  ])

  const city = providedCity ?? await reverseGeocode(lat, lon)

  const w = weatherRes.data

  const timezoneOffset = (() => {
    const utcNow = new Date()
    const localStr = utcNow.toLocaleString('en-US', { timeZone: w.timezone })
    const localDate = new Date(localStr)
    return Math.round((localDate.getTime() - utcNow.getTime()) / 1000)
  })()

  const current: CurrentWeather = {
    temp: w.current.temperature_2m,
    feels_like: w.current.apparent_temperature,
    humidity: w.current.relative_humidity_2m,
    pressure: Math.round(w.current.pressure_msl),
    visibility: estimateVisibility(w.current.weather_code),
    uvi: w.daily.uv_index_max?.[0] ?? 0,
    wind_speed: w.current.wind_speed_10m / 3.6,
    wind_deg: w.current.wind_direction_10m,
    wind_gust: w.current.wind_gusts_10m
      ? w.current.wind_gusts_10m / 3.6
      : undefined,
    clouds: w.current.cloud_cover,
    sunrise: isoToUnix(w.daily.sunrise[0]),
    sunset: isoToUnix(w.daily.sunset[0]),
    dt: isoToUnix(w.current.time),
    condition: mapCondition(w.current.weather_code),
  }

  const hourly: HourlyForecast[] = w.hourly.time
    .slice(0, 24)
    .map((timeStr: string, i: number) => ({
      dt: isoToUnix(timeStr),
      temp: w.hourly.temperature_2m[i],
      feels_like: w.hourly.apparent_temperature[i],
      humidity: w.hourly.relative_humidity_2m[i],
      pressure: Math.round(w.hourly.surface_pressure[i]),
      wind_speed: w.hourly.wind_speed_10m[i] / 3.6,
      wind_deg: w.hourly.wind_direction_10m[i],
      clouds: w.hourly.cloud_cover[i],
      pop: (w.hourly.precipitation_probability[i] ?? 0) / 100,
      visibility: estimateVisibility(w.hourly.weather_code[i]),
      condition: mapCondition(w.hourly.weather_code[i]),
    }))

  const daily: DailyForecast[] = w.daily.time.map(
    (dateStr: string, i: number) => ({
      dt: dateToUnix(dateStr),
      temp_min: w.daily.temperature_2m_min[i],
      temp_max: w.daily.temperature_2m_max[i],
      humidity: 0,
      pressure: 0,
      wind_speed: w.daily.wind_speed_10m_max[i] / 3.6,
      wind_deg: w.daily.wind_direction_10m_dominant[i],
      clouds: 0,
      pop: (w.daily.precipitation_probability_max[i] ?? 0) / 100,
      uvi: w.daily.uv_index_max[i],
      condition: mapCondition(w.daily.weather_code[i]),
      sunrise: isoToUnix(w.daily.sunrise[i]),
      sunset: isoToUnix(w.daily.sunset[i]),
    })
  )

  const aqCurrent = aqRes.data.current
  const air_quality: AirQuality = {
    aqi: aqCurrent.european_aqi,
    co: aqCurrent.carbon_monoxide,
    no2: aqCurrent.nitrogen_dioxide,
    o3: aqCurrent.ozone,
    pm2_5: aqCurrent.pm2_5,
    pm10: aqCurrent.pm10,
    so2: aqCurrent.sulphur_dioxide,
  }

  return {
    current,
    hourly,
    daily,
    air_quality,
    city,
    timezone_offset: timezoneOffset,
  }
}

export function hasApiKey(): boolean {
  return true
}
