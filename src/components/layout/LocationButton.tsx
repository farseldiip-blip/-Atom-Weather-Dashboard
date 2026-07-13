import { Navigation, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useWeatherContext } from '@/context/WeatherContext'

export function LocationButton() {
  const { detectLocation, detectingLocation } = useWeatherContext()

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={detectLocation}
      disabled={detectingLocation}
      aria-label="Detect current location"
      title="Use my current location"
    >
      {detectingLocation ? (
        <Loader2 size={16} className="animate-spin" />
      ) : (
        <Navigation size={16} />
      )}
    </Button>
  )
}
