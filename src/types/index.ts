export interface Coordinates {
  lat: number
  lon: number
}

export interface WeatherCondition {
  id: number
  main: string
  description: string
  icon: string
}

export interface CurrentWeather {
  temp: number
  feels_like: number
  humidity: number
  pressure: number
  visibility: number
  uvi: number
  wind_speed: number
  wind_deg: number
  wind_gust?: number
  clouds: number
  sunrise: number
  sunset: number
  dt: number
  condition: WeatherCondition
}

export interface HourlyForecast {
  dt: number
  temp: number
  feels_like: number
  humidity: number
  pressure: number
  wind_speed: number
  wind_deg: number
  clouds: number
  pop: number
  visibility: number
  condition: WeatherCondition
}

export interface DailyForecast {
  dt: number
  temp_min: number
  temp_max: number
  humidity: number
  pressure: number
  wind_speed: number
  wind_deg: number
  clouds: number
  pop: number
  uvi: number
  condition: WeatherCondition
  sunrise: number
  sunset: number
}

export interface AirQuality {
  aqi: number
  co: number
  no2: number
  o3: number
  pm2_5: number
  pm10: number
  so2: number
}

export interface City {
  name: string
  country: string
  country_code: string
  state?: string
  lat: number
  lon: number
}

export interface WeatherData {
  current: CurrentWeather
  hourly: HourlyForecast[]
  daily: DailyForecast[]
  air_quality: AirQuality
  city: City
  timezone_offset: number
}

export type WeatherTheme = 'sunny' | 'cloudy' | 'rainy' | 'snowy' | 'stormy' | 'night' | 'foggy'

export type ThemeMode = 'light' | 'dark' | 'system'

export interface FavoriteCity {
  name: string
  country: string
  country_code: string
  lat: number
  lon: number
  added_at: number
}

export interface SearchHistory {
  query: string
  timestamp: number
}

export interface AppSettings {
  temperature_unit: 'celsius' | 'fahrenheit'
  wind_speed_unit: 'ms' | 'kmh' | 'mph'
  theme: ThemeMode
}
