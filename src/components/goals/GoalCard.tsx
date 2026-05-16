import type { GoalProgress } from '@/hooks/useGoals'
import { Card } from '@/components/ui/Card'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { getCategoryInfo } from '@/types/timeEntry'
import { formatDurationShort } from '@/utils/time'
import { Trash2 } from 'lucide-react'
import { deleteGoal } from '@/db/goalStore'

interface Props {
  item: GoalProgress
  onDelete: () => void
}

export function GoalCard({ item, onDelete }: Props) {
  const { goal, currentMinutes, percentage, isWarning, isExceeded } = item
  const remaining = Math.max(0, goal.dailyLimit - currentMinutes)
  const label = goal.targetType === 'category'
    ? getCategoryInfo(goal.targetValue as any)?.label ?? goal.targetValue
    : goal.targetValue

  return (
    <Card className={`${isExceeded ? 'border-red-200 dark:border-red-900/50' : isWarning ? 'border-amber-200 dark:border-amber-900/50' : ''}`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-serif font-bold text-stone-700 dark:text-stone-300">{label}</span>
          <span className="text-xs font-sans text-stone-400">
            {goal.targetType === 'category' ? '类别' : 'App'}
          </span>
        </div>
        <button
          onClick={async () => { await deleteGoal(goal.id); onDelete() }}
          className="p-1.5 rounded-md text-stone-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors cursor-pointer"
        >
          <Trash2 size={14} />
        </button>
      </div>
      <ProgressBar
        value={percentage}
        color={isExceeded ? 'bg-red-400' : isWarning ? 'bg-amber-400' : 'bg-warm-500'}
        height={6}
      />
      <div className="flex justify-between mt-2 text-sm font-sans">
        <span className="text-stone-400">
          <span className="tabular-nums font-medium text-stone-600 dark:text-stone-400">{remaining > 0 ? formatDurationShort(remaining) : '0'}</span>
          <span className="mx-1.5 text-stone-300 dark:text-stone-600">|</span>
          <span className="tabular-nums">{formatDurationShort(currentMinutes)}</span>
          <span className="mx-1.5 text-stone-300 dark:text-stone-600">|</span>
          <span className="tabular-nums">{formatDurationShort(goal.dailyLimit)}</span>
        </span>
        <span className={`font-medium ${isExceeded ? 'text-red-500' : isWarning ? 'text-amber-500' : 'text-stone-400'}`}>
          {percentage}%
        </span>
      </div>
    </Card>
  )
}
