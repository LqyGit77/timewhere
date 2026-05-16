import { useEffect, useRef } from 'react'
import { useTimerStore } from '@/stores/useTimerStore'
import { useFocusStore } from '@/stores/useFocusStore'

export function useTimerTick() {
  const tick = useTimerStore(s => s.tick)
  const isRunning = useTimerStore(s => s.isRunning)
  const intervalRef = useRef<number | null>(null)

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = window.setInterval(tick, 1000)
    }
    return () => {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
  }, [isRunning, tick])
}

export function useFocusTick() {
  const tick = useFocusStore(s => s.tick)
  const status = useFocusStore(s => s.status)
  const intervalRef = useRef<number | null>(null)

  useEffect(() => {
    if (status === 'running') {
      // Use shorter interval for smoother countdown
      intervalRef.current = window.setInterval(tick, 200)
    }
    return () => {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
  }, [status, tick])
}
