interface SkeletonProps {
  className?: string
  variant?: 'text' | 'circular' | 'rectangular'
  width?: string
  height?: string
  animate?: boolean
}

export function Skeleton({
  className = '',
  variant = 'text',
  width,
  height,
  animate = true,
}: SkeletonProps) {
  const base = 'bg-white/5 rounded-lg overflow-hidden relative'
  const animClass = animate ? 'animate-shimmer' : ''

  const shapeClass =
    variant === 'circular'
      ? 'rounded-full'
      : variant === 'rectangular'
        ? 'rounded-xl'
        : 'rounded-lg'

  return (
    <div
      className={`${base} ${shapeClass} ${animClass} ${className}`}
      style={{
        width: width || '100%',
        height: height || (variant === 'circular' ? width : undefined),
      }}
      aria-hidden="true"
    >
      <div
        className={`absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent ${animClass}`}
      />
    </div>
  )
}

export function WeatherCardSkeleton() {
  return (
    <div className="glass rounded-[var(--radius-card)] p-6 space-y-4">
      <Skeleton width="40%" height="1rem" />
      <Skeleton width="60%" height="3rem" />
      <div className="flex gap-4">
        <Skeleton width="80px" height="80px" variant="circular" />
        <div className="flex-1 space-y-2">
          <Skeleton width="100%" />
          <Skeleton width="70%" />
          <Skeleton width="85%" />
        </div>
      </div>
    </div>
  )
}

export function ForecastSkeleton() {
  return (
    <div className="glass rounded-[var(--radius-card)] p-6 space-y-3">
      <Skeleton width="30%" height="1rem" />
      <div className="flex gap-3 overflow-hidden">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex-shrink-0 w-20 space-y-2">
            <Skeleton width="100%" height="0.75rem" />
            <Skeleton width="50%" height="2rem" variant="circular" className="mx-auto" />
            <Skeleton width="100%" height="0.75rem" />
          </div>
        ))}
      </div>
    </div>
  )
}
