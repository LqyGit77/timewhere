import { useState } from 'react'
import { useDailyReport } from '@/hooks/useDailyReport'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { formatDuration, formatDateWithWeekday } from '@/utils/time'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'
import { getCategoryInfo } from '@/types/timeEntry'
import dayjs from 'dayjs'
import { ChevronLeft, ChevronRight, FileText } from 'lucide-react'

export default function ReportPage() {
  const [currentDate, setCurrentDate] = useState(dayjs().subtract(1, 'day').format('YYYY-MM-DD'))
  const { report, loading } = useDailyReport(currentDate)

  const navigate = (direction: -1 | 1) => {
    setCurrentDate(dayjs(currentDate).add(direction, 'day').format('YYYY-MM-DD'))
  }

  return (
    <div className="p-5 max-w-2xl mx-auto space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileText size={18} className="text-warm-500" />
          <h2 className="text-lg font-serif font-bold text-stone-800 dark:text-stone-200">每日报告</h2>
        </div>
        <div className="flex items-center gap-2 bg-white dark:bg-stone-900 rounded-lg card-stack border border-warm-200/40 dark:border-stone-800/40 px-2 py-1">
          <button onClick={() => navigate(-1)} className="p-1.5 rounded-md hover:bg-warm-100 dark:hover:bg-stone-800 text-stone-500 cursor-pointer">
            <ChevronLeft size={16} />
          </button>
          <span className="text-sm font-sans font-medium text-stone-700 dark:text-stone-300 min-w-20 text-center tabular-nums">
            {dayjs(currentDate).format('M月D日')}
          </span>
          <button
            onClick={() => navigate(1)}
            disabled={dayjs(currentDate).isSame(dayjs(), 'day') || dayjs(currentDate).isAfter(dayjs(), 'day')}
            className="p-1.5 rounded-md hover:bg-warm-100 dark:hover:bg-stone-800 text-stone-500 disabled:opacity-30 cursor-pointer"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {loading ? (
        <Card><p className="text-stone-400 text-center py-6 font-sans text-sm">加载中...</p></Card>
      ) : !report ? (
        <Card>
          <EmptyState
            title="暂无数据"
            description={dayjs(currentDate).isSame(dayjs(), 'day') ? '今天还没结束，明天再来查看报告吧' : '该日无使用记录'}
          />
        </Card>
      ) : (
        <>
          <div className="relative overflow-hidden bg-gradient-to-br from-warm-600 to-warm-800 rounded-2xl p-6 text-white shadow-lg">
            <div className="absolute top-0 right-0 w-36 h-36 bg-white/5 rounded-full -translate-y-1/3 translate-x-1/4" />
            <div className="relative">
              <p className="text-warm-200 text-sm font-sans mb-1">{formatDateWithWeekday(report.date)}</p>
              <p className="text-3xl font-serif font-bold tracking-tight">{formatDuration(report.totalDuration)}</p>
              <p className="text-warm-200 text-sm font-sans mt-3">{report.encouragement}</p>
            </div>
          </div>

          <Card>
            <h3 className="font-sans text-xs font-medium text-stone-500 tracking-wide uppercase mb-3">各类别使用分布</h3>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={Object.entries(report.categoryBreakdown).map(([k, v]) => ({
                    name: getCategoryInfo(k as any).label,
                    value: v,
                    color: getCategoryInfo(k as any).color,
                  }))}
                  cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={2}
                >
                  {Object.keys(report.categoryBreakdown).map((k, i) => (
                    <Cell key={i} fill={getCategoryInfo(k as any).color} stroke="none" />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null
                    return (
                      <div className="bg-white dark:bg-stone-800 px-3 py-2 rounded-lg shadow-lg text-sm font-sans border border-warm-200/50 dark:border-stone-700/50">
                        <span className="font-medium text-stone-700 dark:text-stone-200">{payload[0].name}</span>
                        <span className="text-stone-400 mx-1">·</span>
                        <span className="font-mono text-warm-600 dark:text-warm-400">{payload[0].value} 分钟</span>
                      </div>
                    )
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </Card>

          <Card>
            <h3 className="font-sans text-xs font-medium text-stone-500 tracking-wide uppercase mb-3">App 详细使用</h3>
            <div className="space-y-2">
              {Object.entries(report.appBreakdown)
                .sort(([, a], [, b]) => b - a)
                .map(([app, minutes]) => (
                  <div key={app} className="flex items-center justify-between py-1.5 border-b border-warm-100 dark:border-stone-800/60 last:border-0">
                    <span className="text-sm font-serif text-stone-700 dark:text-stone-300">{app}</span>
                    <span className="text-sm font-mono text-stone-500 tabular-nums">{formatDuration(minutes)}</span>
                  </div>
                ))}
            </div>
          </Card>
        </>
      )}
    </div>
  )
}
