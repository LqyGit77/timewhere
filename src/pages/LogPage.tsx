import { useEffect, useState } from 'react'
import { useTimerStore } from '@/stores/useTimerStore'
import { useTimerTick } from '@/hooks/useTimer'
import { TimerControl } from '@/components/time/TimerControl'
import { ManualEntryForm } from '@/components/time/ManualEntryForm'
import { TimeEntryList } from '@/components/time/TimeEntryList'
import { Timer } from 'lucide-react'

export default function LogPage() {
  const { restoreTimer, loadTodayEntries } = useTimerStore()
  useTimerTick()
  const [showManual, setShowManual] = useState(false)

  useEffect(() => {
    restoreTimer()
    loadTodayEntries()
  }, [restoreTimer, loadTodayEntries])

  return (
    <div className="p-5 max-w-2xl mx-auto space-y-5 animate-fade-in">
      <div className="flex items-center gap-2">
        <Timer size={18} className="text-warm-500" />
        <h2 className="text-lg font-serif font-bold text-stone-800 dark:text-stone-200">时间记录</h2>
      </div>

      <TimerControl />

      <button
        onClick={() => setShowManual(!showManual)}
        className="text-sm text-warm-600 hover:text-warm-700 font-sans font-medium transition-colors cursor-pointer"
      >
        {showManual ? '收起' : '+ 手动添加'}
      </button>

      {showManual && <ManualEntryForm onClose={() => setShowManual(false)} />}

      <div>
        <h3 className="font-sans text-xs font-medium text-stone-500 tracking-wide uppercase mb-3">今日记录</h3>
        <TimeEntryList />
      </div>
    </div>
  )
}
