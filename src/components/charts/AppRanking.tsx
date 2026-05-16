import { getCategoryInfo } from '@/types/timeEntry'
import type { TimeEntry } from '@/types/timeEntry'
import { summarizeByApp } from '@/utils/stats'
import { formatDurationShort } from '@/utils/time'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'

interface Props {
  entries: TimeEntry[]
  totalMinutes: number
}

export function AppRanking({ entries, totalMinutes }: Props) {
  const data = summarizeByApp(entries, totalMinutes)

  if (data.length === 0) {
    return (
      <Card>
        <h3 className="font-medium text-stone-500 mb-2 font-sans text-xs tracking-wide uppercase">使用排行榜</h3>
        <EmptyState title="暂无数据" />
      </Card>
    )
  }

  return (
    <Card>
      <h3 className="font-medium text-stone-500 mb-4 font-sans text-xs tracking-wide uppercase">使用排行榜</h3>
      <div className="space-y-0">
        {data.map((item, i) => {
          const cat = getCategoryInfo(item.category as any)
          const isTop3 = i < 3
          return (
            <div key={item.appName}
              className={`flex items-center gap-3 py-2.5 ${i < data.length - 1 ? 'border-b border-warm-100 dark:border-stone-800/60' : ''}`}>
              <span className={`w-5 text-center text-xs font-serif font-bold ${isTop3 ? 'text-warm-500' : 'text-stone-300 dark:text-stone-600'}`}>
                {i + 1}
              </span>
              <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
              <div className="flex-1 min-w-0">
                <span className="text-sm font-serif text-stone-700 dark:text-stone-300">{item.appName}</span>
                <span className="text-xs text-stone-400 ml-2 font-sans">{cat.label}</span>
              </div>
              <div className="flex items-center gap-3 shrink-0 font-sans">
                <span className="text-sm font-mono text-stone-500 tabular-nums">{formatDurationShort(item.totalMinutes)}</span>
                <span className="text-xs text-stone-400 w-8 text-right tabular-nums">{item.percentage}%</span>
              </div>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
