export interface Goal {
  id: string
  targetType: 'app' | 'category'
  targetValue: string
  dailyLimit: number // minutes
  enabled: boolean
  createdAt: number
  updatedAt: number
}
