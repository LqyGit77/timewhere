import { getDb } from './index'
import type { Goal } from '@/types'
import { generateId } from '@/utils/id'

export async function addGoal(goal: Omit<Goal, 'id' | 'createdAt' | 'updatedAt'>): Promise<Goal> {
  const db = await getDb()
  const now = Date.now()
  const full: Goal = { ...goal, id: generateId(), createdAt: now, updatedAt: now }
  await db.add('goals', full)
  return full
}

export async function updateGoal(id: string, updates: Partial<Goal>): Promise<void> {
  const db = await getDb()
  const existing = await db.get('goals', id)
  if (!existing) throw new Error(`Goal ${id} not found`)
  await db.put('goals', { ...existing, ...updates, updatedAt: Date.now() })
}

export async function deleteGoal(id: string): Promise<void> {
  const db = await getDb()
  await db.delete('goals', id)
}

export async function getGoals(): Promise<Goal[]> {
  const db = await getDb()
  return db.getAll('goals')
}

export async function getEnabledGoals(): Promise<Goal[]> {
  const db = await getDb()
  const all = await db.getAll('goals')
  return all.filter(g => g.enabled)
}
