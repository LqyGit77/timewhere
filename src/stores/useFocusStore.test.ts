import { describe, it, expect, beforeEach, vi } from 'vitest'
import { useFocusStore } from './useFocusStore'

// Mock IndexedDB calls
vi.mock('@/db/focusStore', () => ({
  addFocusSession: vi.fn().mockResolvedValue(undefined),
  updateFocusSession: vi.fn().mockResolvedValue(undefined),
}))

vi.mock('@/utils/id', () => ({
  generateId: () => 'mock-session-id',
}))

vi.mock('@/utils/time', () => ({
  today: () => '2026-05-15',
}))

describe('useFocusStore', () => {
  beforeEach(() => {
    // Reset store
    useFocusStore.setState({
      status: 'idle',
      plannedDuration: 0,
      remainingSeconds: 0,
      elapsedSeconds: 0,
      sessionId: null,
      endTime: null,
    })
    localStorage.clear()
    vi.clearAllMocks()
  })

  it('starts with idle state', () => {
    const state = useFocusStore.getState()
    expect(state.status).toBe('idle')
    expect(state.remainingSeconds).toBe(0)
    expect(state.sessionId).toBeNull()
  })

  it('startFocus transitions to running', () => {
    useFocusStore.getState().startFocus(25)
    const state = useFocusStore.getState()

    expect(state.status).toBe('running')
    expect(state.plannedDuration).toBe(1500) // 25 * 60
    expect(state.remainingSeconds).toBe(1500)
    expect(state.sessionId).toBe('mock-session-id')
    expect(state.elapsedSeconds).toBe(0)
    expect(state.endTime).toBeGreaterThan(Date.now())
  })

  it('pauseFocus transitions to paused', () => {
    useFocusStore.getState().startFocus(25)
    useFocusStore.getState().pauseFocus()
    const state = useFocusStore.getState()

    expect(state.status).toBe('paused')
  })

  it('resumeFocus transitions back to running', () => {
    useFocusStore.getState().startFocus(25)
    useFocusStore.getState().pauseFocus()
    useFocusStore.getState().resumeFocus()
    const state = useFocusStore.getState()

    expect(state.status).toBe('running')
  })

  it('tick decrements remaining time when running', () => {
    useFocusStore.getState().startFocus(25)
    const initialEndTime = useFocusStore.getState().endTime!

    // Simulate 2 seconds passing
    vi.spyOn(Date, 'now').mockImplementation(() => initialEndTime - 2000)
    useFocusStore.getState().tick()

    const state = useFocusStore.getState()
    expect(state.remainingSeconds).toBeLessThan(1500)
    expect(state.elapsedSeconds).toBeGreaterThan(0)
  })

  it('tick completes when remaining hits 0', () => {
    useFocusStore.getState().startFocus(25)
    const initialEndTime = useFocusStore.getState().endTime!

    // Simulate timer expiry
    vi.spyOn(Date, 'now').mockImplementation(() => initialEndTime + 1000)
    useFocusStore.getState().tick()

    const state = useFocusStore.getState()
    expect(state.status).toBe('completed')
    expect(state.remainingSeconds).toBe(0)
  })

  it('resetFocus clears session state', () => {
    useFocusStore.getState().startFocus(25)
    useFocusStore.getState().resetFocus()
    const state = useFocusStore.getState()

    expect(state.status).toBe('idle')
    expect(state.sessionId).toBeNull()
    expect(state.remainingSeconds).toBe(0)
    expect(state.elapsedSeconds).toBe(0)
  })

  it('persists active focus to localStorage', () => {
    useFocusStore.getState().startFocus(25)
    const saved = JSON.parse(localStorage.getItem('timewhere_active_focus')!)
    expect(saved).not.toBeNull()
    expect(saved.sessionId).toBe('mock-session-id')
    expect(saved.status).toBe('running')
    expect(saved.plannedDuration).toBe(1500)
  })

  it('removes localStorage entry after resetFocus', () => {
    useFocusStore.getState().startFocus(25)
    useFocusStore.getState().resetFocus()
    expect(localStorage.getItem('timewhere_active_focus')).toBeNull()
  })
})
