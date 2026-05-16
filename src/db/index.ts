import { openDB, type IDBPDatabase } from 'idb'
import type { TimeEntry, Goal, FocusSession, DailyReport } from '@/types'
import { DB_NAME, DB_VERSION } from '@/utils/constants'

export interface TimeWhereDB {
  timeEntries: {
    key: string
    value: TimeEntry
    indexes: {
      'by_date': string
      'by_date_duration': [string, number]
      'by_start_time': number
    }
  }
  goals: {
    key: string
    value: Goal
    indexes: {
      'by_enabled': boolean
      'by_type': string
    }
  }
  focusSessions: {
    key: string
    value: FocusSession
    indexes: {
      'by_date': string
      'by_completed': boolean
    }
  }
  dailyReports: {
    key: string
    value: DailyReport
  }
}

let dbPromise: Promise<IDBPDatabase<TimeWhereDB>> | null = null

export function getDb(): Promise<IDBPDatabase<TimeWhereDB>> {
  if (!dbPromise) {
    dbPromise = openDB<TimeWhereDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('timeEntries')) {
          const entryStore = db.createObjectStore('timeEntries', { keyPath: 'id' })
          entryStore.createIndex('by_date', 'date')
          entryStore.createIndex('by_date_duration', ['date', 'duration'])
          entryStore.createIndex('by_start_time', 'startTime')
        }
        if (!db.objectStoreNames.contains('goals')) {
          const goalStore = db.createObjectStore('goals', { keyPath: 'id' })
          goalStore.createIndex('by_enabled', 'enabled')
          goalStore.createIndex('by_type', 'targetType')
        }
        if (!db.objectStoreNames.contains('focusSessions')) {
          const focusStore = db.createObjectStore('focusSessions', { keyPath: 'id' })
          focusStore.createIndex('by_date', 'date')
          focusStore.createIndex('by_completed', 'completed')
        }
        if (!db.objectStoreNames.contains('dailyReports')) {
          db.createObjectStore('dailyReports', { keyPath: 'date' })
        }
      },
    })
  }
  return dbPromise
}
