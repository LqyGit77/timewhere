import { useState, useEffect, useCallback } from 'react'
import type { Goal } from '@/types'
import { getEnabledGoals } from '@/db/goalStore'
import { getEntriesByDate } from '@/db/timeEntryStore'
import { today } from '@/utils/time'
import { GOAL_WARNING_THRESHOLD } from '@/utils/constants'
import { useAppStore } from '@/stores/useAppStore'

export interface GoalProgress {
  goal: Goal
  currentMinutes: number
  percentage: number
  isWarning: boolean
  isExceeded: boolean
}

export function useGoals() {
  const [goals, setGoals] = useState<Goal[]>([])
  const [progress, setProgress] = useState<GoalProgress[]>([])
  const showToast = useAppStore(s => s.showToast)

  const refresh = useCallback(async () => {
    const allGoals = await getEnabledGoals()
    setGoals(allGoals)

    const todayEntries = await getEntriesByDate(today())
    const appMinutes: Record<string, number> = {}
    const categoryMinutes: Record<string, number> = {}

    for (const e of todayEntries) {
      appMinutes[e.appName] = (appMinutes[e.appName] || 0) + e.duration
      categoryMinutes[e.category] = (categoryMinutes[e.category] || 0) + e.duration
    }

    const result: GoalProgress[] = allGoals.map(g => {
      const current = g.targetType === 'app'
        ? (appMinutes[g.targetValue] || 0)
        : (categoryMinutes[g.targetValue] || 0)
      return {
        goal: g,
        currentMinutes: current,
        percentage: g.dailyLimit > 0 ? Math.min(100, Math.round((current / g.dailyLimit) * 100)) : 0,
        isWarning: current >= g.dailyLimit * GOAL_WARNING_THRESHOLD && current < g.dailyLimit,
        isExceeded: current >= g.dailyLimit,
      }
    })

    setProgress(result)
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  return { goals, progress, refresh }
}
