import { useTimerStore } from '@/stores/useTimerStore'
import { getCategoryInfo } from '@/types/timeEntry'
import { formatTime } from '@/utils/time'
import { formatDurationShort } from '@/utils/time'
import { Trash2 } from 'lucide-react'
import { EmptyState } from '@/components/ui/EmptyState'

export function TimeEntryList() {
  const entries = useTimerStore(s => s.entries)
  const deleteEntry = useTimerStore(s => s.deleteEntry)

  if (entries.length === 0) {
    return (
      <EmptyState
        title="今天还没有记录"
        description="开始计时或手动添加一条记录吧"
      />
    )
  }

  return (
    <div className="space-y-2">
      {entries.map(entry => {
        const cat = getCategoryInfo(entry.category)
        const isActive = entry.endTime === null
        return (
          <div
            key={entry.id}
            className={`flex items-center gap-3 p-3.5 rounded-xl border transition-all
              ${isActive
                ? 'border-warm-300/60 dark:border-warm-700/40 bg-warm-50/80 dark:bg-warm-900/10'
                : 'border-warm-200/40 dark:border-stone-800/40 bg-white dark:bg-stone-900 card-stack'}`}
          >
            <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-serif font-medium text-stone-700 dark:text-stone-300 truncate">{entry.appName}</span>
                <span className="text-[10px] font-sans text-stone-400 dark:text-stone-500 shrink-0 px-1.5 py-0.5 bg-warm-50 dark:bg-stone-800 rounded-full">{cat.label}</span>
                {isActive && (
                  <span className="text-[10px] font-sans text-warm-600 dark:text-warm-400 animate-pulse shrink-0">计时中</span>
                )}
              </div>
              <div className="text-xs font-sans text-stone-400 dark:text-stone-500 mt-0.5">
                {formatTime(entry.startTime)} - {entry.endTime ? formatTime(entry.endTime) : '现在'}
              </div>
            </div>
            <div className="text-right shrink-0">
              <div className={`font-mono text-sm tabular-nums ${isActive ? 'text-warm-600 dark:text-warm-400 font-medium' : 'text-stone-500'}`}>
                {isActive ? '--' : formatDurationShort(entry.duration)}
              </div>
            </div>
            {!isActive && (
              <button
                onClick={() => deleteEntry(entry.id)}
                className="p-1.5 rounded-lg text-stone-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors cursor-pointer"
              >
                <Trash2 size={13} />
              </button>
            )}
          </div>
        )
      })}
    </div>
  )
}
