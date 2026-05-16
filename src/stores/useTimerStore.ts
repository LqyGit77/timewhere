import { create } from 'zustand'
import type { TimeEntry, Category } from '@/types'
import { getEntriesByDate, addTimeEntry, updateTimeEntry, deleteTimeEntry, getTimeEntry } from '@/db/timeEntryStore'
import { TIMER_STORAGE_KEY } from '@/utils/constants'
import { today, formatTime } from '@/utils/time'
import dayjs from 'dayjs'

interface ActiveTimerData {
  id: string
  appName: string
  category: Category
  startTime: number
}

interface TimerState {
  isRunning: boolean
  currentEntry: TimeEntry | null
  elapsedSeconds: number
  entries: TimeEntry[]
  loaded: boolean

  loadTodayEntries: () => Promise<void>
  startTimer: (appName: string, category: Category) => Promise<void>
  stopTimer: () => Promise<TimeEntry>
  deleteEntry: (id: string) => Promise<void>
  restoreTimer: () => Promise<void>
  tick: () => void
}

export const useTimerStore = create<TimerState>((set, get) => ({
  isRunning: false,
  currentEntry: null,
  elapsedSeconds: 0,
  entries: [],
  loaded: false,

  loadTodayEntries: async () => {
    const entries = await getEntriesByDate(today())
    entries.sort((a, b) => b.startTime - a.startTime)
    set({ entries, loaded: true })
  },

  startTimer: async (appName: string, category: Category) => {
    const now = Date.now()
    const entry = await addTimeEntry({
      appName,
      category,
      startTime: now,
      endTime: null,
      duration: 0,
      note: '',
      date: today(),
    })

    const data: ActiveTimerData = {
      id: entry.id,
      appName,
      category,
      startTime: now,
    }
    localStorage.setItem(TIMER_STORAGE_KEY, JSON.stringify(data))

    set({
      isRunning: true,
      currentEntry: entry,
      elapsedSeconds: 0,
    })
  },

  stopTimer: async () => {
    const { currentEntry } = get()
    if (!currentEntry) throw new Error('No active timer')

    const now = Date.now()
    const durationMinutes = Math.round((now - currentEntry.startTime) / 60000)
    const startOfDay = dayjs().startOf('day').valueOf()
    const endOfDay = dayjs().endOf('day').valueOf()

    const isSameDay = currentEntry.startTime >= startOfDay && currentEntry.startTime < endOfDay

    if (isSameDay) {
      // Normal same-day case
      await updateTimeEntry(currentEntry.id, {
        endTime: now,
        duration: Math.max(1, durationMinutes),
      })
    } else {
      // Genuine cross-day: startTime is before today began
      const firstPartMinutes = Math.max(1, Math.round((endOfDay - currentEntry.startTime) / 60000))
      const secondPartMinutes = Math.max(1, Math.round((now - endOfDay) / 60000))

      await updateTimeEntry(currentEntry.id, {
        endTime: endOfDay,
        duration: firstPartMinutes,
        date: dayjs(currentEntry.startTime).format('YYYY-MM-DD'),
      })

      const secondEntry = await addTimeEntry({
        appName: currentEntry.appName,
        category: currentEntry.category,
        startTime: startOfDay,
        endTime: now,
        duration: secondPartMinutes,
        note: currentEntry.note,
        date: today(),
      })
    }

    localStorage.removeItem(TIMER_STORAGE_KEY)

    const updated = await getTimeEntry(currentEntry.id)
    const entries = await getEntriesByDate(today())
    entries.sort((a, b) => b.startTime - a.startTime)

    set({
      isRunning: false,
      currentEntry: null,
      elapsedSeconds: 0,
      entries,
    })

    return updated!
  },

  deleteEntry: async (id: string) => {
    await deleteTimeEntry(id)
    const entries = await getEntriesByDate(today())
    entries.sort((a, b) => b.startTime - a.startTime)
    set({ entries })
  },

  restoreTimer: async () => {
    const raw = localStorage.getItem(TIMER_STORAGE_KEY)
    if (!raw) return

    try {
      const data: ActiveTimerData = JSON.parse(raw)
      const entry = await getTimeEntry(data.id)
      if (entry && entry.endTime === null) {
        const elapsed = Math.floor((Date.now() - entry.startTime) / 1000)
        set({
          isRunning: true,
          currentEntry: entry,
          elapsedSeconds: elapsed,
        })
      } else {
        localStorage.removeItem(TIMER_STORAGE_KEY)
      }
    } catch {
      localStorage.removeItem(TIMER_STORAGE_KEY)
    }
  },

  tick: () => {
    const { isRunning, currentEntry } = get()
    if (isRunning && currentEntry) {
      set({ elapsedSeconds: Math.floor((Date.now() - currentEntry.startTime) / 1000) })
    }
  },
}))
