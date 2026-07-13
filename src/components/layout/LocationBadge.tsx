import { MapPin } from 'lucide-react'
import { useWeatherContext } from '@/context/WeatherContext'
import { motion, AnimatePresence } from 'framer-motion'

export function LocationBadge() {
  const { locationStatus, city } = useWeatherContext()

  if (locationStatus === 'default') return null

  const label =
    locationStatus === 'gps'
      ? 'Current Location'
      : `Viewing: ${city.name}${city.country ? `, ${city.country}` : ''}`

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={locationStatus === 'gps' ? 'gps' : city.name}
        initial={{ opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -4 }}
        transition={{ duration: 0.2 }}
        className="flex items-center justify-center gap-1.5 py-1.5"
      >
        <MapPin size={12} className="text-rain-blue flex-shrink-0" />
        <span className="text-silver text-[11px] font-medium font-[family-name:var(--font-body)]">
          {label}
        </span>
      </motion.div>
    </AnimatePresence>
  )
}
