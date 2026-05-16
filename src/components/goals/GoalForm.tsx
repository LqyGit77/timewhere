import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { CATEGORIES } from '@/types/timeEntry'
import { addGoal } from '@/db/goalStore'
import { Plus } from 'lucide-react'

interface Props {
  onCreated: () => void
}

export function GoalForm({ onCreated }: Props) {
  const [targetType, setTargetType] = useState<'app' | 'category'>('app')
  const [targetValue, setTargetValue] = useState('')
  const [dailyLimit, setDailyLimit] = useState(60)

  const handleSubmit = async () => {
    if (!targetValue.trim()) return
    await addGoal({
      targetType,
      targetValue: targetValue.trim(),
      dailyLimit,
      enabled: true,
    })
    setTargetValue('')
    setDailyLimit(60)
    onCreated()
  }

  return (
    <Card>
      <h3 className="font-sans text-xs font-medium text-stone-500 tracking-wide uppercase mb-4 flex items-center gap-2">
        <Plus size={13} className="text-warm-500" />
        添加目标
      </h3>
      <div className="space-y-3">
        <div className="flex gap-2">
          <button
            onClick={() => setTargetType('app')}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer
              ${targetType === 'app' ? 'bg-warm-600 text-white' : 'bg-warm-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400'}`}
          >
            按 App
          </button>
          <button
            onClick={() => setTargetType('category')}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer
              ${targetType === 'category' ? 'bg-warm-600 text-white' : 'bg-warm-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400'}`}
          >
            按类别
          </button>
        </div>

        {targetType === 'app' ? (
          <input
            type="text"
            value={targetValue}
            onChange={e => setTargetValue(e.target.value)}
            placeholder="App 名称"
            className="w-full px-3.5 py-2.5 rounded-lg border border-warm-200/60 dark:border-stone-700/60 bg-white dark:bg-stone-800 text-stone-700 dark:text-stone-300 placeholder-stone-300 dark:placeholder-stone-600 focus:outline-none focus:ring-2 focus:ring-warm-400/40 font-sans text-sm"
          />
        ) : (
          <select
            value={targetValue}
            onChange={e => setTargetValue(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-warm-200/60 dark:border-stone-700/60 bg-white dark:bg-stone-800 text-stone-700 dark:text-stone-300 focus:outline-none focus:ring-2 focus:ring-warm-400/40 font-sans text-sm"
          >
            <option value="">选择类别</option>
            {CATEGORIES.map(c => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        )}

        <div>
          <label className="block text-xs font-sans text-stone-400 mb-1.5">
            每日限制（分钟）
          </label>
          <input
            type="number"
            value={dailyLimit}
            onChange={e => setDailyLimit(Math.max(1, Number(e.target.value)))}
            min={1}
            className="w-full px-3.5 py-2.5 rounded-lg border border-warm-200/60 dark:border-stone-700/60 bg-white dark:bg-stone-800 text-stone-700 dark:text-stone-300 focus:outline-none focus:ring-2 focus:ring-warm-400/40 font-sans text-sm"
          />
        </div>

        <Button onClick={handleSubmit} disabled={!targetValue.trim()} className="w-full">
          添加目标
        </Button>
      </div>
    </Card>
  )
}
