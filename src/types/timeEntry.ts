export interface TimeEntry {
  id: string
  appName: string
  category: Category
  startTime: number
  endTime: number | null
  duration: number // minutes
  note: string
  date: string // YYYY-MM-DD
  createdAt: number
  updatedAt: number
}

export type Category =
  | 'social'
  | 'entertainment'
  | 'productivity'
  | 'education'
  | 'news'
  | 'shopping'
  | 'games'
  | 'health'
  | 'music'
  | 'other'

export const CATEGORIES: { value: Category; label: string; color: string }[] = [
  { value: 'social', label: '社交', color: '#3b82f6' },
  { value: 'entertainment', label: '娱乐', color: '#ef4444' },
  { value: 'productivity', label: '效率', color: '#22c55e' },
  { value: 'education', label: '学习', color: '#a855f7' },
  { value: 'news', label: '新闻', color: '#f97316' },
  { value: 'shopping', label: '购物', color: '#ec4899' },
  { value: 'games', label: '游戏', color: '#14b8a6' },
  { value: 'health', label: '健康', color: '#84cc16' },
  { value: 'music', label: '音乐', color: '#06b6d4' },
  { value: 'other', label: '其他', color: '#6b7280' },
]

export function getCategoryInfo(category: Category) {
  return CATEGORIES.find(c => c.value === category) ?? CATEGORIES[9]
}
