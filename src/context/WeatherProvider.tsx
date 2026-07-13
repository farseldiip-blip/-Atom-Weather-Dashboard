import { useState, useEffect, useCallback, useRef, type ReactNode } from 'react'
import { WeatherContext, type LocationStatus } from '@/context/WeatherContext'
import { fetchWeatherData } from '@/api/weather'
import { getWeatherTheme } from '@/utils'
import { DEFAULT_CITY } from '@/constants'
import type { City, WeatherData, WeatherTheme } from '@/types'
import {
  getDetectedLocation,
  saveDetectedLocation,
} from '@/utils/storage'
import type { DetectedLocation } from '@/constants'

function cityFromDetected(d: DetectedLocation): City {
  return {
    name: d.city,
    country: d.country,
    country_code: d.country_code,
    state: d.state,
    lat: d.lat,
    lon: d.lon,
  }
}

function requestGeolocation(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation not supported'))
      return
    }
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      timeout: 10000,
      enableHighAccuracy: false,
      maximumAge: 300000,
    })
  })
}

export function WeatherProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<WeatherData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [weatherTheme, setWeatherTheme] = useState<WeatherTheme>('sunny')
  const [timezoneOffset, setTimezoneOffset] = useState(0)
  const [city, setCityState] = useState<City>(DEFAULT_CITY)
  const [locationStatus, setLocationStatus] = useState<LocationStatus>('default')
  const [detectingLocation, setDetectingLocation] = useState(false)
  const requestIdRef = useRef(0)
  const initializedRef = useRef(false)

  const applyResult = useCallback(
    (result: WeatherData, status: LocationStatus) => {
      setData(result)
      setCityState(result.city)
      setWeatherTheme(getWeatherTheme(result.current, result.timezone_offset))
      setTimezoneOffset(result.timezone_offset)
      setLocationStatus(status)
    },
    []
  )

  const loadWeather = useCallback(
    async (lat: number, lon: number, providedCity?: City, status: LocationStatus = 'searched') => {
      const thisRequestId = ++requestIdRef.current
      setLoading(true)
      setError(null)
      try {
        const result = await fetchWeatherData(lat, lon, providedCity)
        if (thisRequestId === requestIdRef.current) {
          applyResult(result, status)
        }
      } catch (err) {
        if (thisRequestId === requestIdRef.current) {
          setError(err instanceof Error ? err.message : 'Failed to load weather data')
        }
      } finally {
        if (thisRequestId === requestIdRef.current) {
          setLoading(false)
        }
      }
    },
    [applyResult]
  )

  const detectLocation = useCallback(async () => {
    setDetectingLocation(true)
    setError(null)
    try {
      const position = await requestGeolocation()
      const { latitude, longitude } = position.coords
      const result = await fetchWeatherData(latitude, longitude)
      const detected: DetectedLocation = {
        city: result.city.name,
        country: result.city.country,
        country_code: result.city.country_code,
        state: result.city.state,
        lat: latitude,
        lon: longitude,
        detected_at: Date.now(),
      }
      saveDetectedLocation(detected)
      applyResult(result, 'gps')
    } catch (err) {
      if (err instanceof Error && err.message === 'Geolocation not supported') {
        setError('Location detection is not supported by your browser')
      } else if (err instanceof GeolocationPositionError) {
        if (err.code === err.PERMISSION_DENIED) {
          setError('Location access was denied. You can search for a city instead.')
        } else if (err.code === err.TIMEOUT) {
          setError('Location request timed out. Please try again.')
        } else {
          setError('Unable to determine your location. Please try again.')
        }
      } else {
        setError('Unable to determine your location. Please try again.')
      }
    } finally {
      setDetectingLocation(false)
    }
  }, [applyResult])

  useEffect(() => {
    if (initializedRef.current) return
    initializedRef.current = true

    const cached = getDetectedLocation()
    if (cached) {
      const cachedCity = cityFromDetected(cached)
      setCityState(cachedCity)
      setLocationStatus('gps')
      loadWeather(cached.lat, cached.lon, cachedCity, 'gps')
      return
    }

    loadWeather(DEFAULT_CITY.lat, DEFAULT_CITY.lon, DEFAULT_CITY, 'default')

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords
          try {
            const result = await fetchWeatherData(latitude, longitude)
            const detected: DetectedLocation = {
              city: result.city.name,
              country: result.city.country,
              country_code: result.city.country_code,
              state: result.city.state,
              lat: latitude,
              lon: longitude,
              detected_at: Date.now(),
            }
            saveDetectedLocation(detected)
            applyResult(result, 'gps')
          } catch {
            // Reverse geocoding or weather fetch failed, keep default
          }
        },
        () => {
          // Permission denied or unavailable — default city already loaded
        },
        { timeout: 10000, enableHighAccuracy: false }
      )
    }
  }, [loadWeather, applyResult])

  useEffect(() => {
    const interval = setInterval(() => {
      loadWeather(city.lat, city.lon, city, locationStatus)
    }, 10 * 60 * 1000)
    return () => clearInterval(interval)
  }, [city.lat, city.lon, loadWeather, locationStatus])

  const setCity = useCallback(
    (newCity: City) => {
      setCityState(newCity)
      setLocationStatus('searched')
      loadWeather(newCity.lat, newCity.lon, newCity, 'searched')
    },
    [loadWeather]
  )

  const refresh = useCallback(() => {
    loadWeather(city.lat, city.lon, city, locationStatus)
  }, [city.lat, city.lon, loadWeather, locationStatus])

  return (
    <WeatherContext.Provider
      value={{
        data,
        loading,
        error,
        weatherTheme,
        timezoneOffset,
        city,
        locationStatus,
        detectingLocation,
        setCity,
        refresh,
        detectLocation,
      }}
    >
      {children}
    </WeatherContext.Provider>
  )
}
