import { getDb } from './index'
import type { DailyReport } from '@/types'

export async function saveDailyReport(report: DailyReport): Promise<void> {
  const db = await getDb()
  await db.put('dailyReports', report)
}

export async function getDailyReport(date: string): Promise<DailyReport | undefined> {
  const db = await getDb()
  return db.get('dailyReports', date)
}

export async function getDailyReportsByRange(startDate: string, endDate: string): Promise<DailyReport[]> {
  const db = await getDb()
  const all = await db.getAll('dailyReports')
  return all.filter(r => r.date >= startDate && r.date <= endDate)
}
