import type { ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  className?: string
  onClick?: () => void
}

export function Card({ children, className = '', onClick }: CardProps) {
  return (
    <div
      className={`bg-white dark:bg-stone-900 rounded-xl card-stack border border-warm-200/40 dark:border-stone-800/40 p-5 transition-all duration-200
        ${onClick ? 'cursor-pointer hover:-translate-y-0.5' : ''} ${className}`}
      onClick={onClick}
    >
      {children}
    </div>
  )
}
