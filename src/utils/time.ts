import dayjs from 'dayjs'
import 'dayjs/locale/zh-cn'

dayjs.locale('zh-cn')

export function formatDuration(minutes: number): string {
  if (minutes < 1) return '不到 1 分钟'
  const h = Math.floor(minutes / 60)
  const m = Math.round(minutes % 60)
  if (h === 0) return `${m} 分钟`
  if (m === 0) return `${h} 小时`
  return `${h} 小时 ${m} 分钟`
}

export function formatDurationShort(minutes: number): string {
  if (minutes < 1) return '0m'
  const h = Math.floor(minutes / 60)
  const m = Math.round(minutes % 60)
  if (h === 0) return `${m}m`
  if (m === 0) return `${h}h`
  return `${h}h${m}m`
}

export function formatDate(date: string): string {
  return dayjs(date).format('M月D日')
}

export function formatDateWithWeekday(date: string): string {
  return dayjs(date).format('M月D日 dddd')
}

export function formatTime(timestamp: number): string {
  return dayjs(timestamp).format('HH:mm')
}

export function today(): string {
  return dayjs().format('YYYY-MM-DD')
}

export function yesterday(): string {
  return dayjs().subtract(1, 'day').format('YYYY-MM-DD')
}

export function daysAgo(n: number): string {
  return dayjs().subtract(n, 'day').format('YYYY-MM-DD')
}

export function getDayOfWeek(date: string): string {
  return dayjs(date).format('dddd')
}

export function getDateRange(days: number): string[] {
  const result: string[] = []
  for (let i = days - 1; i >= 0; i--) {
    result.push(dayjs().subtract(i, 'day').format('YYYY-MM-DD'))
  }
  return result
}
