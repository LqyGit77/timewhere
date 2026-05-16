import { useState, useEffect, useCallback } from 'react'
import dayjs from 'dayjs'
import { getEntriesByDateRange, getEntriesByDate } from '@/db/timeEntryStore'
import { formatDurationShort, formatTime } from '@/utils/time'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { getCategoryInfo } from '@/types/timeEntry'

function getColorClass(minutes: number): string {
  if (minutes === 0) return 'text-stone-400'
  if (minutes < 60) return 'bg-warm-100 dark:bg-warm-900/30 text-warm-700 dark:text-warm-300'
  if (minutes < 180) return 'bg-warm-200 dark:bg-warm-800/40 text-warm-800 dark:text-warm-200'
  if (minutes < 300) return 'bg-warm-300 dark:bg-warm-700/50 text-warm-900 dark:text-warm-100'
  return 'bg-warm-500 dark:bg-warm-600/60 text-white'
}

interface DayEntries {
  date: string
  entries: { appName: string; category: string; duration: number; startTime: number; endTime: number | null }[]
}

export function CalendarGrid() {
  const [currentMonth, setCurrentMonth] = useState(dayjs())
  const [dayData, setDayData] = useState<Map<string, number>>(new Map())
  const [selectedDay, setSelectedDay] = useState<DayEntries | null>(null)

  const monthStart = currentMonth.startOf('month')
  const monthEnd = currentMonth.endOf('month')
  const startDate = monthStart.startOf('week').format('YYYY-MM-DD')
  const endDate = monthEnd.endOf('week').format('YYYY-MM-DD')

  const loadData = useCallback(async () => {
    const entries = await getEntriesByDateRange(startDate, endDate)
    const map = new Map<string, number>()
    for (const e of entries) {
      map.set(e.date, (map.get(e.date) || 0) + e.duration)
    }
    setDayData(map)
  }, [startDate, endDate])

  useEffect(() => { loadData() }, [loadData])

  const weeks: string[][] = []
  let cursor = dayjs(startDate)
  while (cursor.isBefore(dayjs(endDate)) || cursor.isSame(endDate, 'day')) {
    if (weeks.length === 0 || weeks[weeks.length - 1].length === 7) weeks.push([])
    weeks[weeks.length - 1].push(cursor.format('YYYY-MM-DD'))
    cursor = cursor.add(1, 'day')
  }

  const today = dayjs().format('YYYY-MM-DD')

  const handleDayClick = async (date: string) => {
    const dayEntries = await getEntriesByDate(date)
    const entries = dayEntries.map(e => ({
      appName: e.appName, category: e.category, duration: e.duration,
      startTime: e.startTime, endTime: e.endTime,
    })).sort((a, b) => b.startTime - a.startTime)
    setSelectedDay({ date, entries })
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <button onClick={() => setCurrentMonth(m => m.subtract(1, 'month'))}
          className="p-2 rounded-lg hover:bg-warm-100 dark:hover:bg-stone-800 text-stone-500 transition-colors cursor-pointer">
          <ChevronLeft size={18} />
        </button>
        <h2 className="text-base font-serif font-bold text-stone-700 dark:text-stone-300">{currentMonth.format('YYYY 年 M 月')}</h2>
        <button onClick={() => setCurrentMonth(m => m.add(1, 'month'))}
          className="p-2 rounded-lg hover:bg-warm-100 dark:hover:bg-stone-800 text-stone-500 transition-colors cursor-pointer">
          <ChevronRight size={18} />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-2">
        {['日', '一', '二', '三', '四', '五', '六'].map(d => (
          <div key={d} className="text-center text-xs font-sans text-stone-400 py-1">{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {weeks.flat().map(date => {
          const minutes = dayData.get(date) || 0
          const isToday = date === today
          const dayNum = dayjs(date).date()
          return (
            <button key={date} onClick={() => handleDayClick(date)}
              className={`aspect-square rounded-xl flex flex-col items-center justify-center text-sm transition-all cursor-pointer
                ${getColorClass(minutes)}
                ${isToday ? 'ring-2 ring-warm-500 ring-offset-2 ring-offset-warm-50 dark:ring-offset-stone-950' : 'hover:bg-warm-50 dark:hover:bg-stone-800/50'}`}>
              <span className="text-xs font-medium">{dayNum}</span>
              {minutes > 0 && <span className="text-[9px] mt-0.5 font-mono opacity-80">{formatDurationShort(minutes)}</span>}
            </button>
          )
        })}
      </div>

      <Modal open={!!selectedDay} onClose={() => setSelectedDay(null)}
        title={selectedDay?.date ? dayjs(selectedDay.date).format('M月D日 dddd') : ''}>
        {selectedDay && (
          <div>
            <p className="text-xs font-sans text-stone-400 mb-3">
              总使用时间：<span className="font-mono font-medium text-stone-600 dark:text-stone-300">{formatDurationShort(selectedDay.entries.reduce((s, e) => s + e.duration, 0))}</span>
            </p>
            {selectedDay.entries.length === 0 ? (
              <p className="text-stone-400 text-sm font-sans py-4 text-center">当日无记录</p>
            ) : (
              <div className="space-y-2">
                {selectedDay.entries.map((e, i) => {
                  const cat = getCategoryInfo(e.category as any)
                  return (
                    <div key={i} className="flex items-center gap-2.5 text-sm">
                      <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                      <span className="font-serif text-stone-700 dark:text-stone-300">{e.appName}</span>
                      <span className="text-[10px] font-sans text-stone-400">{cat.label}</span>
                      <span className="text-xs font-sans text-stone-400 ml-auto">
                        {formatTime(e.startTime)}-{e.endTime ? formatTime(e.endTime) : '现在'}
                      </span>
                      <span className="font-mono text-xs text-stone-500 tabular-nums">{formatDurationShort(e.duration)}</span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}
