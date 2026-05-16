import type { TimeEntry } from '@/types'

export interface AppSummary {
  appName: string
  category: string
  totalMinutes: number
  percentage: number
}

export interface DailySummary {
  date: string
  totalMinutes: number
}

export function summarizeByApp(entries: TimeEntry[], totalMinutes: number): AppSummary[] {
  const map = new Map<string, { minutes: number; category: string }>()
  for (const e of entries) {
    const existing = map.get(e.appName)
    if (existing) {
      existing.minutes += e.duration
    } else {
      map.set(e.appName, { minutes: e.duration, category: e.category })
    }
  }
  const result: AppSummary[] = []
  for (const [appName, { minutes, category }] of map) {
    result.push({
      appName,
      category,
      totalMinutes: minutes,
      percentage: totalMinutes > 0 ? Math.round((minutes / totalMinutes) * 100) : 0,
    })
  }
  return result.sort((a, b) => b.totalMinutes - a.totalMinutes)
}

export function summarizeByCategory(entries: TimeEntry[]): Record<string, number> {
  const map: Record<string, number> = {}
  for (const e of entries) {
    map[e.category] = (map[e.category] || 0) + e.duration
  }
  return map
}

export function generateEncouragement(diffPercent: number): string {
  if (diffPercent < -20) return `太棒了！比昨天少了 ${Math.abs(diffPercent)}%，继续保持！`
  if (diffPercent < 0) return `不错！比昨天少了 ${Math.abs(diffPercent)}%，有进步！`
  if (diffPercent === 0) return '和昨天持平，尝试减少一些无效时间吧！'
  if (diffPercent < 20) return `比昨天多了 ${diffPercent}%，注意控制哦！`
  return `比昨天多了 ${diffPercent}%，需要调整时间分配了！`
}

export function computeDailySummaries(
  entriesByDate: Map<string, TimeEntry[]>
): DailySummary[] {
  const result: DailySummary[] = []
  for (const [date, entries] of entriesByDate) {
    const total = entries.reduce((s, e) => s + e.duration, 0)
    result.push({ date, totalMinutes: total })
  }
  return result.sort((a, b) => a.date.localeCompare(b.date))
}
