import { useEffect, useRef, type ReactNode } from 'react'
import { X, Thermometer, Wind, Palette } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useSettingsContext } from '@/context/SettingsProvider'
import { useTheme } from '@/context/ThemeProvider'
import { motion, AnimatePresence } from 'framer-motion'

interface SettingsModalProps {
  isOpen: boolean
  onClose: () => void
}

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const { settings, updateSettings } = useSettingsContext()
  const { mode, setMode } = useTheme()
  const dialogRef = useRef<HTMLDivElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (isOpen) {
      previousFocusRef.current = document.activeElement as HTMLElement
      // Focus the dialog after animation starts
      requestAnimationFrame(() => {
        dialogRef.current?.focus()
      })
    } else if (previousFocusRef.current) {
      previousFocusRef.current.focus()
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [isOpen, onClose])

  // Trap focus inside modal
  useEffect(() => {
    if (!isOpen) return
    const dialog = dialogRef.current
    if (!dialog) return

    const handler = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return
      const focusable = dialog.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      )
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    dialog.addEventListener('keydown', handler)
    return () => dialog.removeEventListener('keydown', handler)
  }, [isOpen])

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label="Settings"
            tabIndex={-1}
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="fixed inset-4 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-full sm:max-w-md z-50 overflow-auto rounded-[var(--radius-card)] glass p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-white text-lg font-semibold font-[family-name:var(--font-display)]">
                Settings
              </h2>
              <Button variant="ghost" size="sm" onClick={onClose} aria-label="Close settings">
                <X size={18} />
              </Button>
            </div>

            <div className="space-y-6">
              {/* Temperature Unit */}
              <SettingSection
                icon={<Thermometer size={16} />}
                title="Temperature unit"
              >
                <div className="flex gap-2" role="radiogroup" aria-label="Temperature unit">
                  <UnitButton
                    active={settings.temperature_unit === 'celsius'}
                    onClick={() => updateSettings({ temperature_unit: 'celsius' })}
                  >
                    Celsius
                  </UnitButton>
                  <UnitButton
                    active={settings.temperature_unit === 'fahrenheit'}
                    onClick={() => updateSettings({ temperature_unit: 'fahrenheit' })}
                  >
                    Fahrenheit
                  </UnitButton>
                </div>
              </SettingSection>

              {/* Wind Speed Unit */}
              <SettingSection
                icon={<Wind size={16} />}
                title="Wind speed unit"
              >
                <div className="flex gap-2" role="radiogroup" aria-label="Wind speed unit">
                  <UnitButton
                    active={settings.wind_speed_unit === 'ms'}
                    onClick={() => updateSettings({ wind_speed_unit: 'ms' })}
                  >
                    m/s
                  </UnitButton>
                  <UnitButton
                    active={settings.wind_speed_unit === 'kmh'}
                    onClick={() => updateSettings({ wind_speed_unit: 'kmh' })}
                  >
                    km/h
                  </UnitButton>
                  <UnitButton
                    active={settings.wind_speed_unit === 'mph'}
                    onClick={() => updateSettings({ wind_speed_unit: 'mph' })}
                  >
                    mph
                  </UnitButton>
                </div>
              </SettingSection>

              {/* Theme */}
              <SettingSection
                icon={<Palette size={16} />}
                title="Appearance"
              >
                <div className="flex gap-2" role="radiogroup" aria-label="Theme">
                  <UnitButton
                    active={mode === 'dark'}
                    onClick={() => setMode('dark')}
                  >
                    Dark
                  </UnitButton>
                  <UnitButton
                    active={mode === 'light'}
                    onClick={() => setMode('light')}
                  >
                    Light
                  </UnitButton>
                  <UnitButton
                    active={mode === 'system'}
                    onClick={() => setMode('system')}
                  >
                    System
                  </UnitButton>
                </div>
              </SettingSection>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

function SettingSection({
  icon,
  title,
  children,
}: {
  icon: ReactNode
  title: string
  children: ReactNode
}) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <span className="text-silver">{icon}</span>
        <h3 className="text-silver text-xs font-medium uppercase tracking-wider font-[family-name:var(--font-body)]">
          {title}
        </h3>
      </div>
      {children}
    </div>
  )
}

function UnitButton({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 text-sm rounded-xl font-medium transition-all font-[family-name:var(--font-body)] ${
        active
          ? 'bg-rain-blue text-white shadow-lg shadow-rain-blue/20'
          : 'glass-light text-silver hover:text-white hover:bg-white/10'
      }`}
    >
      {children}
    </button>
  )
}
