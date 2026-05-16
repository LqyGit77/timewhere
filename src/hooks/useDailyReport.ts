import { useState, useEffect, useCallback } from 'react'
import type { DailyReport } from '@/types'
import { getDailyReport, saveDailyReport } from '@/db/reportStore'
import { getEntriesByDate, getEntriesByDateRange } from '@/db/timeEntryStore'
import { getDailyReportsByRange } from '@/db/reportStore'
import { generateEncouragement, summarizeByApp, summarizeByCategory } from '@/utils/stats'
import { today, yesterday, daysAgo } from '@/utils/time'
import dayjs from 'dayjs'

export function useDailyReport(date: string) {
  const [report, setReport] = useState<DailyReport | null>(null)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    const existing = await getDailyReport(date)
    if (existing) {
      setReport(existing)
    } else {
      const generated = await generateReport(date)
      setReport(generated)
    }
    setLoading(false)
  }, [date])

  useEffect(() => {
    load()
  }, [load])

  const regenerate = async () => {
    const r = await generateReport(date)
    setReport(r)
  }

  return { report, loading, regenerate }
}

async function generateReport(date: string): Promise<DailyReport | null> {
  const now = dayjs()
  const reportDate = dayjs(date)

  // Don't generate for today (not over yet)
  if (reportDate.isSame(now, 'day')) return null

  const entries = await getEntriesByDate(date)
  if (entries.length === 0) return null

  const total = entries.reduce((s, e) => s + e.duration, 0)
  const appBreakdown: Record<string, number> = {}
  for (const e of entries) {
    appBreakdown[e.appName] = (appBreakdown[e.appName] || 0) + e.duration
  }

  const categoryBreakdown = summarizeByCategory(entries)

  // Get previous day total
  const prevDate = reportDate.subtract(1, 'day').format('YYYY-MM-DD')
  const prevReport = await getDailyReport(prevDate)
  let prevTotal: number
  if (prevReport) {
    prevTotal = prevReport.totalDuration
  } else {
    const prevEntries = await getEntriesByDate(prevDate)
    prevTotal = prevEntries.reduce((s, e) => s + e.duration, 0)
  }
  const diff = prevTotal > 0 ? Math.round(((total - prevTotal) / prevTotal) * 100) : 0

  const report: DailyReport = {
    date,
    totalDuration: total,
    appBreakdown,
    categoryBreakdown,
    previousDayTotal: prevTotal,
    previousDayDiff: diff,
    encouragement: generateEncouragement(diff),
    generatedAt: Date.now(),
  }

  await saveDailyReport(report)
  return report
}

export function useRecentReports() {
  const [reports, setReports] = useState<DailyReport[]>([])

  useEffect(() => {
    const load = async () => {
      const startDate = daysAgo(30)
      const endDate = today()
      const r = await getDailyReportsByRange(startDate, endDate)
      setReports(r)
    }
    load()
  }, [])

  return reports
}
