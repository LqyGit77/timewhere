interface ProgressBarProps {
  value: number
  color?: string
  className?: string
  height?: number
}

export function ProgressBar({ value, color = 'bg-warm-500', className = '', height = 6 }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value))
  const barColor = value > 100 ? 'bg-red-400' : color
  return (
    <div className={`w-full bg-warm-100 dark:bg-stone-800 rounded-full overflow-hidden ${className}`} style={{ height }}>
      <div
        className={`rounded-full transition-all duration-700 ease-out ${barColor}`}
        style={{ width: `${clamped}%`, height }}
      />
    </div>
  )
}
