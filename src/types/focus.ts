export interface FocusSession {
  id: string
  plannedDuration: number
  actualDuration: number
  completed: boolean
  startTime: number
  endTime: number | null
  date: string
  createdAt: number
}
