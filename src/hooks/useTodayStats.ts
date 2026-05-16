import { useMemo } from 'react'
import { useTimerStore } from '@/stores/useTimerStore'
import { summarizeByApp, summarizeByCategory } from '@/utils/stats'
import type { AppSummary } from '@/utils/stats'
import { getEntriesByDate, getEntriesByDateRange } from '@/db/timeEntryStore'
import { today, yesterday, getDateRange } from '@/utils/time'
import { getEnabledGoals } from '@/db/goalStore'
import { getDailyReport } from '@/db/reportStore'
import { useState, useEffect } from 'react'
import type { DailySummary } from '@/utils/stats'
import dayjs from 'dayjs'

export interface TodayStats {
  totalMinutes: number
  yesterdayMinutes: number
  diffPercent: number
  appSummaries: AppSummary[]
  categorySummaries: Record<string, number>
}

export interface WeeklySummary {
  dates: string[]
  data: number[]
}

export function useTodayStats() {
  const entries = useTimerStore(s => s.entries)
  const loaded = useTimerStore(s => s.loaded)

  return useMemo((): TodayStats => {
    const total = entries.reduce((s, e) => s + e.duration, 0)
    return {
      totalMinutes: total,
      yesterdayMinutes: 0,
      diffPercent: 0,
      appSummaries: summarizeByApp(entries, total),
      categorySummaries: summarizeByCategory(entries),
    }
  }, [entries])
}

export function useWeeklyStats() {
  const [weeklyData, setWeeklyData] = useState<number[]>(Array(7).fill(0))
  const dates = getDateRange(7)

  useEffect(() => {
    const load = async () => {
      const entries = await getEntriesByDateRange(dates[0], dates[dates.length - 1])
      const data = dates.map(d => {
        const dayEntries = entries.filter(e => e.date === d)
        return dayEntries.reduce((s, e) => s + e.duration, 0)
      })
      setWeeklyData(data)
    }
    load()
  }, [dates.join(',')])

  return { dates, data: weeklyData }
}

export function useYesterdayDiff() {
  const [diff, setDiff] = useState<number>(0)

  useEffect(() => {
    const load = async () => {
      const todayMinutes = await getEntriesByDate(today()).then(entries =>
        entries.reduce((s, e) => s + e.duration, 0)
      )
      const yesterdayReport = await getDailyReport(yesterday())
      const yesterdayMinutes = yesterdayReport?.totalDuration ?? 0
      if (yesterdayMinutes > 0) {
        setDiff(Math.round(((todayMinutes - yesterdayMinutes) / yesterdayMinutes) * 100))
      }
    }
    load()
  }, [])

  return diff
}
