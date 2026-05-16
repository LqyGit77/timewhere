import type { ReactNode } from 'react'

interface BadgeProps {
  children: ReactNode
  color?: string
  className?: string
}

export function Badge({ children, color = 'bg-warm-100 text-warm-700 dark:bg-warm-900/30 dark:text-warm-400', className = '' }: BadgeProps) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-sans font-medium ${color} ${className}`}>
      {children}
    </span>
  )
}
