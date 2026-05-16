import { getDb } from './index'
import type { FocusSession } from '@/types'
import { generateId } from '@/utils/id'

export async function addFocusSession(session: Omit<FocusSession, 'id' | 'createdAt'>): Promise<FocusSession> {
  const db = await getDb()
  const full: FocusSession = { ...session, id: generateId(), createdAt: Date.now() }
  await db.add('focusSessions', full)
  return full
}

export async function updateFocusSession(id: string, updates: Partial<FocusSession>): Promise<void> {
  const db = await getDb()
  const existing = await db.get('focusSessions', id)
  if (!existing) throw new Error(`FocusSession ${id} not found`)
  await db.put('focusSessions', { ...existing, ...updates })
}

export async function getFocusSessionsByDate(date: string): Promise<FocusSession[]> {
  const db = await getDb()
  return db.getAllFromIndex('focusSessions', 'by_date', date)
}

export async function getAllFocusSessions(): Promise<FocusSession[]> {
  const db = await getDb()
  return db.getAll('focusSessions')
}
