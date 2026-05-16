import { describe, it, expect } from 'vitest'
import {
  summarizeByApp,
  summarizeByCategory,
  generateEncouragement,
  computeDailySummaries,
} from './stats'
import type { TimeEntry } from '@/types'

function makeEntry(overrides: Partial<TimeEntry> & { appName: string; category: string; duration: number }): TimeEntry {
  return {
    id: 'test-id',
    startTime: Date.now(),
    endTime: Date.now(),
    note: '',
    date: '2026-05-15',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    ...overrides,
  }
}

describe('summarizeByApp', () => {
  it('returns empty array for empty entries', () => {
    expect(summarizeByApp([], 0)).toEqual([])
  })

  it('summarizes single entry', () => {
    const entries = [makeEntry({ appName: '抖音', category: 'entertainment', duration: 30 })]
    const result = summarizeByApp(entries, 30)
    expect(result).toHaveLength(1)
    expect(result[0]).toEqual({
      appName: '抖音',
      category: 'entertainment',
      totalMinutes: 30,
      percentage: 100,
    })
  })

  it('aggregates entries by app name', () => {
    const entries = [
      makeEntry({ appName: '抖音', category: 'entertainment', duration: 30 }),
      makeEntry({ appName: '抖音', category: 'entertainment', duration: 20 }),
      makeEntry({ appName: '微信', category: 'social', duration: 10 }),
    ]
    const result = summarizeByApp(entries, 60)
    expect(result).toHaveLength(2)

    const douyin = result.find(r => r.appName === '抖音')
    expect(douyin?.totalMinutes).toBe(50)
    expect(douyin?.percentage).toBe(83) // 50/60 ≈ 83%

    const wechat = result.find(r => r.appName === '微信')
    expect(wechat?.totalMinutes).toBe(10)
    expect(wechat?.percentage).toBe(17) // 10/60 ≈ 17%
  })

  it('sorts by totalMinutes descending', () => {
    const entries = [
      makeEntry({ appName: 'A', category: 'other', duration: 5 }),
      makeEntry({ appName: 'B', category: 'other', duration: 30 }),
      makeEntry({ appName: 'C', category: 'other', duration: 15 }),
    ]
    const result = summarizeByApp(entries, 50)
    expect(result.map(r => r.appName)).toEqual(['B', 'C', 'A'])
  })

  it('uses first encountered category for each app', () => {
    const entries = [
      makeEntry({ appName: '抖音', category: 'social', duration: 10 }),
      makeEntry({ appName: '抖音', category: 'entertainment', duration: 20 }),
    ]
    const result = summarizeByApp(entries, 30)
    expect(result[0].category).toBe('social') // first encountered
  })
})

describe('summarizeByCategory', () => {
  it('returns empty object for empty entries', () => {
    expect(summarizeByCategory([])).toEqual({})
  })

  it('aggregates by category', () => {
    const entries = [
      makeEntry({ appName: '抖音', category: 'entertainment', duration: 30 }),
      makeEntry({ appName: 'B站', category: 'entertainment', duration: 20 }),
      makeEntry({ appName: '微信', category: 'social', duration: 15 }),
    ]
    const result = summarizeByCategory(entries)
    expect(result).toEqual({
      entertainment: 50,
      social: 15,
    })
  })

  it('handles single category', () => {
    const entries = [
      makeEntry({ appName: '抖音', category: 'entertainment', duration: 10 }),
      makeEntry({ appName: 'B站', category: 'entertainment', duration: 20 }),
    ]
    const result = summarizeByCategory(entries)
    expect(result).toEqual({ entertainment: 30 })
  })
})

describe('generateEncouragement', () => {
  it('praises big reduction', () => {
    const msg = generateEncouragement(-30)
    expect(msg).toContain('少了')
    expect(msg).toContain('30')
    expect(msg).toContain('继续保持')
  })

  it('acknowledges small reduction', () => {
    const msg = generateEncouragement(-10)
    expect(msg).toContain('少了')
    expect(msg).toContain('10')
    expect(msg).toContain('有进步')
  })

  it('encourages when same', () => {
    const msg = generateEncouragement(0)
    expect(msg).toContain('持平')
  })

  it('warns on small increase', () => {
    const msg = generateEncouragement(10)
    expect(msg).toContain('多了')
    expect(msg).toContain('注意控制')
  })

  it('warns strongly on big increase', () => {
    const msg = generateEncouragement(25)
    expect(msg).toContain('多了')
    expect(msg).toContain('25')
    expect(msg).toContain('需要调整')
  })
})

describe('computeDailySummaries', () => {
  it('computes daily totals grouped by date', () => {
    const map = new Map<string, TimeEntry[]>([
      ['2026-05-14', [
        makeEntry({ appName: 'A', category: 'other', duration: 30, date: '2026-05-14' }),
        makeEntry({ appName: 'B', category: 'other', duration: 20, date: '2026-05-14' }),
      ]],
      ['2026-05-15', [
        makeEntry({ appName: 'A', category: 'other', duration: 10, date: '2026-05-15' }),
      ]],
    ])

    const result = computeDailySummaries(map)
    expect(result).toHaveLength(2)
    expect(result[0]).toEqual({ date: '2026-05-14', totalMinutes: 50 })
    expect(result[1]).toEqual({ date: '2026-05-15', totalMinutes: 10 })
  })

  it('sorts by date ascending', () => {
    const map = new Map<string, TimeEntry[]>([
      ['2026-05-15', [makeEntry({ appName: 'A', category: 'other', duration: 10, date: '2026-05-15' })]],
      ['2026-05-14', [makeEntry({ appName: 'A', category: 'other', duration: 20, date: '2026-05-14' })]],
      ['2026-05-13', [makeEntry({ appName: 'A', category: 'other', duration: 30, date: '2026-05-13' })]],
    ])

    const result = computeDailySummaries(map)
    expect(result.map(r => r.date)).toEqual(['2026-05-13', '2026-05-14', '2026-05-15'])
  })

  it('returns empty array for empty map', () => {
    expect(computeDailySummaries(new Map())).toEqual([])
  })
})
