import { useEffect } from 'react'
import { useGoals } from '@/hooks/useGoals'
import { GoalCard } from '@/components/goals/GoalCard'
import { GoalForm } from '@/components/goals/GoalForm'
import { EmptyState } from '@/components/ui/EmptyState'
import { Target } from 'lucide-react'

export default function GoalsPage() {
  const { goals, progress, refresh } = useGoals()

  useEffect(() => {
    refresh()
  }, [refresh])

  return (
    <div className="p-5 max-w-2xl mx-auto space-y-5 animate-fade-in">
      <div className="flex items-center gap-2">
        <Target size={18} className="text-warm-500" />
        <h2 className="text-lg font-serif font-bold text-stone-800 dark:text-stone-200">目标管理</h2>
      </div>

      <GoalForm onCreated={refresh} />

      {goals.length === 0 ? (
        <EmptyState
          title="还没有设定目标"
          description="添加目标来限制特定 App 或类别的使用时间"
        />
      ) : (
        <div className="space-y-3" data-tour="goals-list">
          <h3 className="font-sans text-xs font-medium text-stone-500 tracking-wide uppercase">当前目标</h3>
          {progress.map(p => (
            <GoalCard key={p.goal.id} item={p} onDelete={refresh} />
          ))}
        </div>
      )}
    </div>
  )
}
