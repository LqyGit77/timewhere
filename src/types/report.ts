export interface DailyReport {
  date: string
  totalDuration: number
  appBreakdown: Record<string, number>
  categoryBreakdown: Record<string, number>
  previousDayTotal: number
  previousDayDiff: number
  encouragement: string
  generatedAt: number
}
