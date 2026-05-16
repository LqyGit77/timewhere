import { useEffect, useState } from 'react'
import { useTimerStore } from '@/stores/useTimerStore'
import { useTodayStats, useWeeklyStats, useYesterdayDiff } from '@/hooks/useTodayStats'
import { formatDuration, formatDurationShort } from '@/utils/time'
import { UsagePieChart } from '@/components/charts/UsagePieChart'
import { WeeklyBarChart } from '@/components/charts/WeeklyBarChart'
import { AppRanking } from '@/components/charts/AppRanking'
import { Card } from '@/components/ui/Card'
import { useGoals } from '@/hooks/useGoals'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { TrendingUp, TrendingDown, Minus, Clock, Target, BarChart3 } from 'lucide-react'

export default function DashboardPage() {
  const { entries, loaded, loadTodayEntries } = useTimerStore()
  const stats = useTodayStats()
  const { dates, data } = useWeeklyStats()
  const diff = useYesterdayDiff()
  const { progress } = useGoals()

  useEffect(() => {
    loadTodayEntries()
  }, [loadTodayEntries])

  // Show welcome/onboarding when no data (fallback in case tutorial doesn't fire)
  if (loaded && entries.length === 0) {
    return (
      <div className="p-5 max-w-5xl mx-auto space-y-6 animate-fade-in">
        <Card className="text-center py-12">
          <div className="w-16 h-16 rounded-full bg-warm-100 dark:bg-warm-900/30 flex items-center justify-center mx-auto mb-5">
            <span className="text-3xl">⌛</span>
          </div>
          <h2 className="text-2xl font-serif font-bold text-stone-700 dark:text-stone-300 mb-2">
            还没有数据
          </h2>
          <p className="text-sm font-sans text-stone-400 max-w-sm mx-auto mb-8 leading-relaxed">
            前往「记录」页面开始计时，或「目标」页面设置使用限制。
          </p>
        </Card>
      </div>
    )
  }

  return (
    <div className="p-5 max-w-5xl mx-auto space-y-6 animate-fade-in">

      {/* Hero: Today Summary */}
      <div data-tour="hero-stats" className="relative overflow-hidden bg-gradient-to-br from-warm-600 to-warm-800 rounded-2xl p-6 text-white shadow-lg">
        <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/4" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/4" />
        <div className="relative">
          <div className="flex items-center gap-2 text-warm-200 text-sm font-sans mb-1">
            <Clock size={14} />
            <span>今日花费总时长</span>
          </div>
          <div className="flex items-end justify-between">
            <div>
              <p className="text-4xl font-serif font-bold tracking-tight mt-1">
                {stats.totalMinutes >= 60 ? (
                  <>{Math.floor(stats.totalMinutes / 60)}<span className="text-xl font-sans text-warm-200 font-normal"> 小时 </span>{stats.totalMinutes % 60}<span className="text-xl font-sans text-warm-200 font-normal"> 分钟</span></>
                ) : (
                  <>{stats.totalMinutes}<span className="text-xl font-sans text-warm-200 font-normal"> 分钟</span></>
                )}
              </p>
              <p className="text-warm-200 text-sm font-sans mt-1">
                共 {stats.appSummaries.length} 个应用
              </p>
            </div>
            <div className="text-right">
              <p className="text-warm-200 text-xs font-sans mb-1">较昨日</p>
              <div className={`flex items-center gap-1 text-sm font-sans font-medium
                ${diff > 0 ? 'text-amber-300' : diff < 0 ? 'text-emerald-300' : 'text-warm-200'}`}>
                {diff > 0 ? <TrendingUp size={15} /> : diff < 0 ? <TrendingDown size={15} /> : <Minus size={15} />}
                <span>{diff > 0 ? '+' : ''}{diff}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Goals progress */}
      {progress.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 font-sans">
            <Target size={15} className="text-warm-500" />
            <h3 className="text-sm font-medium text-stone-500 dark:text-stone-400 tracking-wide uppercase">目标进度</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {progress.map(p => {
              const remaining = Math.max(0, p.goal.dailyLimit - p.currentMinutes)
              return (
                <div key={p.goal.id}
                  className="bg-white dark:bg-stone-900 rounded-xl card-stack border border-warm-200/40 dark:border-stone-800/40 p-4
                    transition-all duration-200 hover:-translate-y-0.5">
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-sm font-serif font-bold text-stone-700 dark:text-stone-300">{p.goal.targetValue}</span>
                    <span className={`font-sans text-xs font-medium ${p.isExceeded ? 'text-red-500' : p.isWarning ? 'text-amber-500' : 'text-stone-400'}`}>
                      <span className="tabular-nums">{remaining > 0 ? formatDurationShort(remaining) : '0m'}</span>
                      <span className="mx-1.5 text-stone-300 dark:text-stone-600">|</span>
                      <span className="tabular-nums">{formatDurationShort(p.currentMinutes)}</span>
                      <span className="mx-1.5 text-stone-300 dark:text-stone-600">|</span>
                      <span className="tabular-nums">{formatDurationShort(p.goal.dailyLimit)}</span>
                    </span>
                  </div>
                  <ProgressBar
                    value={p.percentage}
                    color={p.isExceeded ? 'bg-red-400' : p.isWarning ? 'bg-amber-400' : 'bg-warm-500'}
                    height={5}
                  />
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Charts */}
      <div data-tour="charts-section">
        <div className="flex items-center gap-2 mb-3 font-sans">
          <BarChart3 size={15} className="text-warm-500" />
          <h3 className="text-sm font-medium text-stone-500 dark:text-stone-400 tracking-wide uppercase">使用分析</h3>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <UsagePieChart entries={entries} totalMinutes={stats.totalMinutes} />
          <WeeklyBarChart dates={dates} data={data} />
        </div>
      </div>

      {/* Ranking */}
      <AppRanking entries={entries} totalMinutes={stats.totalMinutes} />
    </div>
  )
}
