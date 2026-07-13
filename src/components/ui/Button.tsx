import type { ReactNode, ButtonHTMLAttributes } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  icon?: ReactNode
  children?: ReactNode
}

const variants = {
  primary:
    'bg-rain-blue text-white hover:bg-rain-deep active:scale-[0.97] shadow-lg shadow-rain-blue/20',
  secondary:
    'glass-light text-silver-light hover:text-white hover:bg-white/10 active:scale-[0.97]',
  ghost:
    'text-silver hover:text-white hover:bg-white/5 active:scale-[0.97]',
  danger:
    'bg-danger/10 text-danger hover:bg-danger/20 active:scale-[0.97]',
}

const sizes = {
  sm: 'px-3 py-1.5 text-xs gap-1.5 rounded-lg',
  md: 'px-4 py-2.5 text-sm gap-2 rounded-xl',
  lg: 'px-6 py-3 text-base gap-2.5 rounded-xl',
}

export function Button({
  variant = 'secondary',
  size = 'md',
  icon,
  children,
  className = '',
  ...props
}: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center font-medium transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed font-[family-name:var(--font-body)] ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {icon && <span className="flex-shrink-0">{icon}</span>}
      {children}
    </button>
  )
}
