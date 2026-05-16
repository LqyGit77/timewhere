import { Inbox } from 'lucide-react'

interface EmptyStateProps {
  title: string
  description?: string
  icon?: React.ReactNode
}

export function EmptyState({ title, description, icon }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <div className="text-warm-200 dark:text-stone-700 mb-3">
        {icon ?? <Inbox size={36} />}
      </div>
      <h3 className="text-sm font-serif font-medium text-stone-500 dark:text-stone-400">{title}</h3>
      {description && <p className="mt-1 text-xs font-sans text-stone-400 dark:text-stone-500">{description}</p>}
    </div>
  )
}
