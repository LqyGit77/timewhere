import { getDb } from './index'
import type { TimeEntry } from '@/types'
import { generateId } from '@/utils/id'
import dayjs from 'dayjs'

export async function addTimeEntry(entry: Omit<TimeEntry, 'id' | 'createdAt' | 'updatedAt'>): Promise<TimeEntry> {
  const db = await getDb()
  const now = Date.now()
  const full: TimeEntry = {
    ...entry,
    id: generateId(),
    createdAt: now,
    updatedAt: now,
  }
  await db.add('timeEntries', full)
  return full
}

export async function updateTimeEntry(id: string, updates: Partial<TimeEntry>): Promise<void> {
  const db = await getDb()
  const existing = await db.get('timeEntries', id)
  if (!existing) throw new Error(`TimeEntry ${id} not found`)
  const updated = { ...existing, ...updates, updatedAt: Date.now() }
  await db.put('timeEntries', updated)
}

export async function deleteTimeEntry(id: string): Promise<void> {
  const db = await getDb()
  await db.delete('timeEntries', id)
}

export async function getTimeEntry(id: string): Promise<TimeEntry | undefined> {
  const db = await getDb()
  return db.get('timeEntries', id)
}

export async function getEntriesByDate(date: string): Promise<TimeEntry[]> {
  const db = await getDb()
  return db.getAllFromIndex('timeEntries', 'by_date', date)
}

export async function getEntriesByDateRange(startDate: string, endDate: string): Promise<TimeEntry[]> {
  const db = await getDb()
  const range = IDBKeyRange.bound(startDate, endDate)
  const all: TimeEntry[] = []
  let cursor = await db.transaction('timeEntries').store.index('by_date').openCursor(range)
  while (cursor) {
    all.push(cursor.value)
    cursor = await cursor.continue()
  }
  return all
}

export async function getEntriesByDateRangeMap(startDate: string, endDate: string): Promise<Map<string, TimeEntry[]>> {
  const entries = await getEntriesByDateRange(startDate, endDate)
  const map = new Map<string, TimeEntry[]>()
  for (const e of entries) {
    const list = map.get(e.date) ?? []
    list.push(e)
    map.set(e.date, list)
  }
  return map
}

export async function getActiveTimerEntry(): Promise<TimeEntry | undefined> {
  const db = await getDb()
  const todayStr = dayjs().format('YYYY-MM-DD')
  const entries = await db.getAllFromIndex('timeEntries', 'by_date', todayStr)
  return entries.find(e => e.endTime === null)
}

export async function getAllEntries(): Promise<TimeEntry[]> {
  const db = await getDb()
  return db.getAll('timeEntries')
}
