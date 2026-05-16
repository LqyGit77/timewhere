import { create } from 'zustand'
import { addFocusSession, updateFocusSession } from '@/db/focusStore'
import { generateId } from '@/utils/id'
import { today } from '@/utils/time'

type FocusStatus = 'idle' | 'running' | 'paused' | 'completed' | 'cancelled'

interface FocusState {
  status: FocusStatus
  plannedDuration: number
  remainingSeconds: number
  elapsedSeconds: number
  sessionId: string | null
  endTime: number | null

  startFocus: (minutes: number) => void
  pauseFocus: () => void
  resumeFocus: () => void
  completeFocus: () => Promise<void>
  cancelFocus: () => Promise<void>
  resetFocus: () => void
  tick: () => void
  restoreFocus: () => void
}

const FOCUS_STORAGE_KEY = 'timewhere_active_focus'

interface PersistedFocus {
  sessionId: string
  plannedDuration: number
  remainingSeconds: number
  elapsedSeconds: number
  endTime: number
  status: 'running' | 'paused'
}

export const useFocusStore = create<FocusState>((set, get) => ({
  status: 'idle',
  plannedDuration: 0,
  remainingSeconds: 0,
  elapsedSeconds: 0,
  sessionId: null,
  endTime: null,

  startFocus: (minutes) => {
    const durationSeconds = minutes * 60
    const endTime = Date.now() + durationSeconds * 1000
    const sessionId = generateId()

    const persisted: PersistedFocus = {
      sessionId,
      plannedDuration: durationSeconds,
      remainingSeconds: durationSeconds,
      elapsedSeconds: 0,
      endTime,
      status: 'running',
    }
    localStorage.setItem(FOCUS_STORAGE_KEY, JSON.stringify(persisted))

    set({
      status: 'running',
      plannedDuration: durationSeconds,
      remainingSeconds: durationSeconds,
      elapsedSeconds: 0,
      sessionId,
      endTime,
    })
  },

  pauseFocus: () => {
    const { remainingSeconds, elapsedSeconds, sessionId, plannedDuration } = get()
    const persisted: PersistedFocus = {
      sessionId: sessionId!,
      plannedDuration,
      remainingSeconds,
      elapsedSeconds,
      endTime: Date.now() + remainingSeconds * 1000,
      status: 'paused',
    }
    localStorage.setItem(FOCUS_STORAGE_KEY, JSON.stringify(persisted))
    set({ status: 'paused' })
  },

  resumeFocus: () => {
    const { remainingSeconds } = get()
    const endTime = Date.now() + remainingSeconds * 1000
    const state = get()
    const persisted: PersistedFocus = {
      sessionId: state.sessionId!,
      plannedDuration: state.plannedDuration,
      remainingSeconds,
      elapsedSeconds: state.elapsedSeconds,
      endTime,
      status: 'running',
    }
    localStorage.setItem(FOCUS_STORAGE_KEY, JSON.stringify(persisted))
    set({ status: 'running', endTime })
  },

  completeFocus: async () => {
    const { sessionId, plannedDuration, elapsedSeconds } = get()
    if (sessionId && elapsedSeconds > 0) {
      await addFocusSession({
        plannedDuration: Math.round(plannedDuration / 60),
        actualDuration: Math.round(elapsedSeconds / 60),
        completed: true,
        startTime: Date.now() - elapsedSeconds * 1000,
        endTime: Date.now(),
        date: today(),
      })
    }
    localStorage.removeItem(FOCUS_STORAGE_KEY)
  },

  cancelFocus: async () => {
    const { sessionId, plannedDuration, elapsedSeconds } = get()
    if (sessionId && elapsedSeconds > 0) {
      await addFocusSession({
        plannedDuration: Math.round(plannedDuration / 60),
        actualDuration: Math.max(1, Math.round(elapsedSeconds / 60)),
        completed: false,
        startTime: Date.now() - elapsedSeconds * 1000,
        endTime: Date.now(),
        date: today(),
      })
    }
    localStorage.removeItem(FOCUS_STORAGE_KEY)
    set({ status: 'cancelled' })
  },

  resetFocus: () => {
    localStorage.removeItem(FOCUS_STORAGE_KEY)
    set({
      status: 'idle',
      plannedDuration: 0,
      remainingSeconds: 0,
      elapsedSeconds: 0,
      sessionId: null,
      endTime: null,
    })
  },

  tick: () => {
    const { status, endTime } = get()
    if (status !== 'running' || !endTime) return

    const remaining = Math.max(0, Math.ceil((endTime - Date.now()) / 1000))
    const elapsed = get().plannedDuration - remaining

    if (remaining <= 0) {
      set({ status: 'completed', remainingSeconds: 0, elapsedSeconds: get().plannedDuration })
      get().completeFocus()
      return
    }

    set({
      remainingSeconds: remaining,
      elapsedSeconds: elapsed,
    })
  },

  restoreFocus: () => {
    const raw = localStorage.getItem(FOCUS_STORAGE_KEY)
    if (!raw) return
    try {
      const data: PersistedFocus = JSON.parse(raw)
      if (data.status === 'running') {
        const remaining = Math.max(0, Math.ceil((data.endTime - Date.now()) / 1000))
        if (remaining <= 0) {
          localStorage.removeItem(FOCUS_STORAGE_KEY)
          set({ status: 'idle', plannedDuration: 0, remainingSeconds: 0, elapsedSeconds: 0, sessionId: null, endTime: null })
          return
        }
        set({
          status: 'running',
          plannedDuration: data.plannedDuration,
          remainingSeconds: remaining,
          elapsedSeconds: data.plannedDuration - remaining,
          sessionId: data.sessionId,
          endTime: data.endTime,
        })
      } else {
        set({
          status: 'paused',
          plannedDuration: data.plannedDuration,
          remainingSeconds: data.remainingSeconds,
          elapsedSeconds: data.elapsedSeconds,
          sessionId: data.sessionId,
          endTime: data.endTime,
        })
      }
    } catch {
      localStorage.removeItem(FOCUS_STORAGE_KEY)
    }
  },
}))
