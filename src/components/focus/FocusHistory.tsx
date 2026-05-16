import { useState, useEffect } from 'react'
import { getAllFocusSessions } from '@/db/focusStore'
import type { FocusSession } from '@/types'
import { formatDate, formatDurationShort } from '@/utils/time'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'

export function FocusHistory() {
  const [sessions, setSessions] = useState<FocusSession[]>([])

  useEffect(() => {
    getAllFocusSessions().then(s => {
      s.sort((a, b) => b.startTime - a.startTime)
      setSessions(s.slice(0, 20))
    })
  }, [])

  if (sessions.length === 0) return null

  const total = sessions.length
  const completed = sessions.filter(s => s.completed).length
  const rate = total > 0 ? Math.round((completed / total) * 100) : 0
  const totalMinutes = sessions.reduce((s, se) => s + se.actualDuration, 0)

  return (
    <Card>
      <h3 className="font-sans text-xs font-medium text-stone-500 tracking-wide uppercase mb-4">专注历史</h3>
      <div className="flex gap-5 mb-4 font-sans text-sm">
        <div><span className="text-stone-400">总次数</span><span className="ml-1.5 font-medium text-stone-600 dark:text-stone-300">{total}</span></div>
        <div><span className="text-stone-400">完成率</span><span className="ml-1.5 font-medium text-stone-600 dark:text-stone-300">{rate}%</span></div>
        <div><span className="text-stone-400">总时长</span><span className="ml-1.5 font-medium text-stone-600 dark:text-stone-300 font-mono">{formatDurationShort(totalMinutes)}</span></div>
      </div>
      <div className="space-y-2 max-h-60 overflow-y-auto">
        {sessions.map(s => (
          <div key={s.id} className="flex items-center justify-between py-1.5 text-sm border-b border-warm-100 dark:border-stone-800/60 last:border-0">
            <div className="flex items-center gap-2.5">
              <span className="font-sans text-stone-500">{formatDate(s.date)}</span>
              <span className={`text-[10px] font-sans px-2 py-0.5 rounded-full font-medium
                ${s.completed ? 'bg-sage-100 text-sage-700 dark:bg-sage-900/30 dark:text-sage-400' : 'bg-stone-100 text-stone-500 dark:bg-stone-800 dark:text-stone-400'}`}>
                {s.completed ? '完成' : '中断'}
              </span>
            </div>
            <span className="font-mono text-xs text-stone-400 tabular-nums">
              {formatDurationShort(s.actualDuration)} / {formatDurationShort(s.plannedDuration)}
            </span>
          </div>
        ))}
      </div>
    </Card>
  )
}
