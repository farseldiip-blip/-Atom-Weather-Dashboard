import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react'
import type { ThemeMode } from '@/types'
import { getSettings, saveSettings } from '@/utils/storage'

interface ThemeContextType {
  mode: ThemeMode
  isDark: boolean
  setMode: (mode: ThemeMode) => void
}

const ThemeContext = createContext<ThemeContextType | null>(null)

function computeIsDark(mode: ThemeMode): boolean {
  if (mode === 'dark') return true
  if (mode === 'light') return false
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>(() => getSettings().theme)
  const [isDark, setIsDark] = useState(() => computeIsDark(mode))

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const handler = () => {
      if (mode === 'system') {
        setIsDark(mq.matches)
      }
    }
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [mode])

  useEffect(() => {
    setIsDark(computeIsDark(mode))
    document.documentElement.classList.toggle('dark', computeIsDark(mode))
    document.documentElement.classList.toggle('light', !computeIsDark(mode))
  }, [mode])

  const setMode = useCallback((newMode: ThemeMode) => {
    setModeState(newMode)
    const settings = getSettings()
    saveSettings({ ...settings, theme: newMode })
  }, [])

  return (
    <ThemeContext.Provider value={{ mode, isDark, setMode }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme(): ThemeContextType {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider')
  return ctx
}
