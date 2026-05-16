import { useTimerStore } from '@/stores/useTimerStore'
import { Clock } from 'lucide-react'

export function Header() {
  const isRunning = useTimerStore(s => s.isRunning)
  const elapsedSeconds = useTimerStore(s => s.elapsedSeconds)
  const currentEntry = useTimerStore(s => s.currentEntry)

  return (
    <header className="sticky top-0 z-30 bg-warm-50/90 dark:bg-stone-950/90 backdrop-blur-md border-b border-warm-200/60 dark:border-stone-800/60">
      <div className="flex items-center justify-between px-5 h-16">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-warm-500" />
          <h1 className="text-lg font-serif font-bold text-stone-800 dark:text-stone-200 tracking-tight">
            时间去哪了
          </h1>
        </div>

        {isRunning && currentEntry && (
          <div className="flex items-center gap-2.5 px-3.5 py-1.5 bg-warm-100 dark:bg-warm-900/30 rounded-full text-sm border border-warm-200/50 dark:border-warm-700/30">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-warm-500 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-warm-600" />
            </span>
            <span className="font-medium text-stone-700 dark:text-stone-300">{currentEntry.appName}</span>
            <span className="font-mono text-sm text-warm-600 dark:text-warm-400 tabular-nums">
              {String(Math.floor(elapsedSeconds / 3600)).padStart(2, '0')}:
              {String(Math.floor((elapsedSeconds % 3600) / 60)).padStart(2, '0')}:
              {String(elapsedSeconds % 60).padStart(2, '0')}
            </span>
          </div>
        )}
      </div>
    </header>
  )
}
