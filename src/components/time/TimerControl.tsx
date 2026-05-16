import { useState, useEffect, useRef } from 'react'
import { useTimerStore } from '@/stores/useTimerStore'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { CATEGORIES, getCategoryInfo } from '@/types/timeEntry'
import type { Category } from '@/types/timeEntry'
import { getAllEntries } from '@/db/timeEntryStore'
import { Play, Square, Clock } from 'lucide-react'

export function TimerControl() {
  const { isRunning, currentEntry, elapsedSeconds, startTimer, stopTimer } = useTimerStore()
  const [appName, setAppName] = useState('')
  const [category, setCategory] = useState<Category>('other')
  const [appSuggestions, setAppSuggestions] = useState<string[]>([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Build app name suggestions from history
  useEffect(() => {
    getAllEntries().then(all => {
      const unique = [...new Set(all.map(e => e.appName).filter(Boolean))].sort()
      setAppSuggestions(unique)
    })
  }, [])

  // Close suggestions on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node) &&
          inputRef.current && !inputRef.current.contains(e.target as Node)) {
        setShowSuggestions(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const filteredSuggestions = appName.trim()
    ? appSuggestions.filter(s => s.toLowerCase().includes(appName.toLowerCase()))
    : appSuggestions

  const handleStart = async () => {
    const name = appName.trim()
    if (!name) return
    await startTimer(name, category)
    setAppName('')
  }

  const handleStop = async () => {
    await stopTimer()
  }

  if (isRunning && currentEntry) {
    return (
      <Card className="text-center py-8">
        <div className="flex items-center justify-center gap-2 text-stone-400 mb-3 font-sans text-sm">
          <Clock size={15} />
          <span>正在计时</span>
        </div>
        <p className="text-lg font-serif font-bold text-stone-700 dark:text-stone-300 mb-2">{currentEntry.appName}</p>
        <p className="text-5xl font-mono font-bold text-warm-600 dark:text-warm-400 mb-2 tabular-nums">
          {String(Math.floor(elapsedSeconds / 3600)).padStart(2, '0')}:
          {String(Math.floor((elapsedSeconds % 3600) / 60)).padStart(2, '0')}:
          {String(elapsedSeconds % 60).padStart(2, '0')}
        </p>
        <p className="text-sm text-stone-400 font-sans mb-5">
          {getCategoryInfo(currentEntry.category).label}
        </p>
        <Button variant="danger" size="lg" onClick={handleStop}>
          <Square size={16} />
          停止计时
        </Button>
      </Card>
    )
  }

  return (
    <Card data-tour="timer-control">
      <h3 className="font-sans text-xs font-medium text-stone-500 tracking-wide uppercase mb-4 flex items-center gap-2">
        <Play size={13} className="text-warm-500" />
        开始计时
      </h3>
      <div className="space-y-3.5">
        <div>
          <label className="block text-xs font-sans text-stone-400 mb-1.5">App 名称</label>
          <input
            ref={inputRef}
            type="text"
            value={appName}
            onChange={e => { setAppName(e.target.value); setShowSuggestions(true) }}
            onFocus={() => setShowSuggestions(true)}
            placeholder="例如：抖音、微信..."
            className="w-full px-3.5 py-2.5 rounded-lg border border-warm-200/60 dark:border-stone-700/60
              bg-white dark:bg-stone-800 text-stone-700 dark:text-stone-300 placeholder-stone-300 dark:placeholder-stone-600
              focus:outline-none focus:ring-2 focus:ring-warm-400/40 focus:border-warm-400 font-sans text-sm transition-all"
            onKeyDown={e => e.key === 'Enter' && handleStart()}
          />
          {/* Autocomplete dropdown */}
          {showSuggestions && filteredSuggestions.length > 0 && (
            <div ref={dropdownRef}
              className="mt-1 max-h-48 overflow-y-auto rounded-lg border border-warm-200/60 dark:border-stone-700/60
                bg-white dark:bg-stone-800 shadow-lg card-stack z-10">
              {filteredSuggestions.map(s => (
                <button key={s} type="button" onClick={() => { setAppName(s); setShowSuggestions(false) }}
                  className="w-full text-left px-3.5 py-2 text-sm font-sans text-stone-700 dark:text-stone-300
                    hover:bg-warm-50 dark:hover:bg-stone-700/50 transition-colors cursor-pointer">
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>
        <div>
          <label className="block text-xs font-sans text-stone-400 mb-1.5">类别</label>
          <select
            value={category}
            onChange={e => setCategory(e.target.value as Category)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-warm-200/60 dark:border-stone-700/60
              bg-white dark:bg-stone-800 text-stone-700 dark:text-stone-300
              focus:outline-none focus:ring-2 focus:ring-warm-400/40 focus:border-warm-400 font-sans text-sm transition-all"
          >
            {CATEGORIES.map(c => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </div>
        <Button onClick={handleStart} disabled={!appName.trim()} className="w-full">
          <Play size={15} />
          开始
        </Button>
      </div>
    </Card>
  )
}
