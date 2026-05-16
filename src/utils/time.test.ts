import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

// Mock dayjs locale
vi.mock('dayjs/locale/zh-cn', () => ({ default: {} }))

// Import after mock
import {
  formatDuration,
  formatDurationShort,
  formatDate,
  formatDateWithWeekday,
  formatTime,
  today,
  yesterday,
  daysAgo,
  getDayOfWeek,
  getDateRange,
} from './time'

describe('formatDuration', () => {
  it('returns "不到 1 分钟" for 0 minutes', () => {
    expect(formatDuration(0)).toBe('不到 1 分钟')
  })

  it('returns minutes only when less than 60', () => {
    expect(formatDuration(5)).toBe('5 分钟')
    expect(formatDuration(59)).toBe('59 分钟')
  })

  it('returns hours only when exact hour', () => {
    expect(formatDuration(60)).toBe('1 小时')
    expect(formatDuration(120)).toBe('2 小时')
  })

  it('returns combined hours and minutes', () => {
    expect(formatDuration(90)).toBe('1 小时 30 分钟')
    expect(formatDuration(150)).toBe('2 小时 30 分钟')
  })

  it('rounds minutes', () => {
    expect(formatDuration(61)).toBe('1 小时 1 分钟')
    expect(formatDuration(65.5)).toBe('1 小时 6 分钟')
  })
})

describe('formatDurationShort', () => {
  it('returns "0m" for 0', () => {
    expect(formatDurationShort(0)).toBe('0m')
  })

  it('returns minutes only', () => {
    expect(formatDurationShort(5)).toBe('5m')
  })

  it('returns hours only', () => {
    expect(formatDurationShort(60)).toBe('1h')
    expect(formatDurationShort(120)).toBe('2h')
  })

  it('returns combined format', () => {
    expect(formatDurationShort(90)).toBe('1h30m')
    expect(formatDurationShort(150)).toBe('2h30m')
  })
})

describe('formatTime', () => {
  it('formats timestamp as HH:mm', () => {
    const date = new Date('2026-05-15T14:30:00').getTime()
    expect(formatTime(date)).toBe('14:30')
  })

  it('pads single-digit hours and minutes', () => {
    const date = new Date('2026-05-15T09:05:00').getTime()
    expect(formatTime(date)).toBe('09:05')
  })
})

describe('formatDate', () => {
  it('formats date string as M月D日', () => {
    expect(formatDate('2026-05-15')).toBe('5月15日')
  })
})

describe('formatDateWithWeekday', () => {
  it('includes weekday', () => {
    const result = formatDateWithWeekday('2026-05-15')
    expect(result).toMatch(/5月15日/)
  })
})

describe('today / yesterday / daysAgo', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-05-15T12:00:00'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('today returns current date', () => {
    expect(today()).toBe('2026-05-15')
  })

  it('yesterday returns previous date', () => {
    expect(yesterday()).toBe('2026-05-14')
  })

  it('daysAgo returns correct offset', () => {
    expect(daysAgo(0)).toBe('2026-05-15')
    expect(daysAgo(1)).toBe('2026-05-14')
    expect(daysAgo(7)).toBe('2026-05-08')
  })
})

describe('getDayOfWeek', () => {
  it('returns a day name string', () => {
    const result = getDayOfWeek('2026-05-15')
    expect(typeof result).toBe('string')
    expect(result.length).toBeGreaterThan(0)
  })
})

describe('getDateRange', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-05-15T12:00:00'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('returns correct date range', () => {
    const range = getDateRange(7)
    expect(range).toHaveLength(7)
    expect(range[0]).toBe('2026-05-09')
    expect(range[6]).toBe('2026-05-15')
  })

  it('returns single day for 1', () => {
    const range = getDateRange(1)
    expect(range).toEqual(['2026-05-15'])
  })
})
