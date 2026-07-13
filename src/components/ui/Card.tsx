import type { ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  className?: string
  variant?: 'default' | 'glass' | 'highlight'
  padding?: 'sm' | 'md' | 'lg'
  onClick?: () => void
}

const variants = {
  default: 'glass',
  glass: 'glass-light',
  highlight: 'glass border-l-2',
}

const paddings = {
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6',
}

export function Card({
  children,
  className = '',
  variant = 'default',
  padding = 'md',
  onClick,
}: CardProps) {
  return (
    <div
      className={`rounded-[var(--radius-card)] transition-all duration-300 ${variants[variant]} ${paddings[padding]} ${
        onClick ? 'cursor-pointer hover:scale-[1.02] hover:shadow-xl' : ''
      } ${className}`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onClick()
              }
            }
          : undefined
      }
    >
      {children}
    </div>
  )
}
