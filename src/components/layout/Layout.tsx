import { useState, type ReactNode } from 'react'
import { SearchBar } from '@/components/layout/SearchBar'
import { LocationButton } from '@/components/layout/LocationButton'
import { LocationBadge } from '@/components/layout/LocationBadge'
import { SettingsModal } from '@/components/layout/SettingsModal'
import { useTheme } from '@/context/ThemeProvider'
import { useWeatherContext } from '@/context/WeatherContext'
import { Sun, Moon, RefreshCw, Settings } from 'lucide-react'
import { Button } from '@/components/ui/Button'

interface LayoutProps {
  children: ReactNode
}

export function Layout({ children }: LayoutProps) {
  const { mode, setMode } = useTheme()
  const { refresh, loading } = useWeatherContext()
  const [settingsOpen, setSettingsOpen] = useState(false)

  return (
    <div className="min-h-dvh relative">
      {/* Header */}
      <header className="sticky top-0 z-50 glass border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-rain-blue to-storm-violet flex items-center justify-center">
                <span className="text-white text-sm font-bold font-[family-name:var(--font-display)]">
                  A
                </span>
              </div>
              <h1 className="text-white text-lg font-semibold font-[family-name:var(--font-display)] tracking-tight hidden sm:block">
                Atmos
              </h1>
            </div>

            {/* Search */}
            <div className="flex-1 max-w-md mx-4">
              <SearchBar />
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1">
              <LocationButton />
              <Button
                variant="ghost"
                size="sm"
                onClick={refresh}
                disabled={loading}
                aria-label="Refresh weather data"
              >
                <RefreshCw
                  size={16}
                  className={loading ? 'animate-spin' : ''}
                />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setMode(mode === 'dark' ? 'light' : 'dark')}
                aria-label={`Switch to ${mode === 'dark' ? 'light' : 'dark'} mode`}
              >
                {mode === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSettingsOpen(true)}
                aria-label="Open settings"
              >
                <Settings size={16} />
              </Button>
            </div>
          </div>
        </div>
        <LocationBadge />
      </header>

      {/* Main */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-20">
        {children}
      </main>

      {/* Settings Modal */}
      <SettingsModal isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  )
}
