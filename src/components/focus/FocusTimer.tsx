import { useState } from 'react'
import { useFocusStore } from '@/stores/useFocusStore'
import { useFocusTick } from '@/hooks/useTimer'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { FOCUS_PRESETS, FOCUS_MIN, FOCUS_MAX } from '@/utils/constants'
import { formatDurationShort } from '@/utils/time'
import { Play, Pause, Square, RotateCcw, Timer as TimerIcon } from 'lucide-react'

export function FocusTimer() {
  useFocusTick()
  const {
    status, remainingSeconds, elapsedSeconds,
    startFocus, pauseFocus, resumeFocus, cancelFocus, resetFocus,
  } = useFocusStore()

  const [customMinutes, setCustomMinutes] = useState(25)

  if (status === 'completed') {
    return (
      <Card className="text-center py-8">
        <div className="w-16 h-16 rounded-full bg-warm-100 dark:bg-warm-900/30 flex items-center justify-center mx-auto mb-4">
          <TimerIcon size={28} className="text-warm-600 dark:text-warm-400" />
        </div>
        <h3 className="text-xl font-serif font-bold text-stone-700 dark:text-stone-300 mb-1">专注完成！</h3>
        <p className="text-sm font-sans text-stone-400 mb-5">
          专注时长：{formatDurationShort(elapsedSeconds / 60)}
        </p>
        <Button onClick={resetFocus} variant="primary">
          <RotateCcw size={15} />
          再来一次
        </Button>
      </Card>
    )
  }

  if (status === 'running' || status === 'paused') {
    const minutes = Math.floor(remainingSeconds / 60)
    const secs = remainingSeconds % 60

    return (
      <Card className="text-center py-8">
        <p className="text-xs font-sans text-stone-400 mb-5 tracking-wide uppercase">
          {status === 'running' ? '专注中...' : '已暂停'}
        </p>
        <div className="text-6xl font-mono font-bold text-warm-600 dark:text-warm-400 mb-6 tabular-nums tracking-wider">
          {String(minutes).padStart(2, '0')}:{String(secs).padStart(2, '0')}
        </div>
        <div className="flex justify-center gap-3">
          {status === 'running' ? (
            <Button variant="secondary" onClick={pauseFocus}>
              <Pause size={15} />
              暂停
            </Button>
          ) : (
            <Button variant="primary" onClick={resumeFocus}>
              <Play size={15} />
              继续
            </Button>
          )}
          <Button variant="danger" onClick={cancelFocus}>
            <Square size={15} />
            结束
          </Button>
        </div>
      </Card>
    )
  }

  return (
    <Card>
      <h3 className="font-sans text-xs font-medium text-stone-500 tracking-wide uppercase mb-5 flex items-center gap-2">
        <TimerIcon size={13} className="text-warm-500" />
        专注模式
      </h3>
      <div className="flex flex-wrap justify-center gap-2 mb-5">
        {FOCUS_PRESETS.map(m => (
          <button key={m} onClick={() => { setCustomMinutes(m); startFocus(m) }}
            className="px-5 py-2.5 rounded-xl bg-warm-50 dark:bg-warm-900/20 text-warm-700 dark:text-warm-400
              hover:bg-warm-100 dark:hover:bg-warm-900/40 font-sans font-medium text-sm transition-all active:scale-95 cursor-pointer border border-warm-200/40 dark:border-warm-700/30">
            {m} 分钟
          </button>
        ))}
      </div>
      <div className="flex items-center justify-center gap-2">
        <input type="number" value={customMinutes}
          onChange={e => setCustomMinutes(Math.max(FOCUS_MIN, Math.min(FOCUS_MAX, Number(e.target.value))))}
          min={FOCUS_MIN} max={FOCUS_MAX}
          className="w-20 px-3 py-2 rounded-lg border border-warm-200/60 dark:border-stone-700/60 bg-white dark:bg-stone-800 text-center
            focus:outline-none focus:ring-2 focus:ring-warm-400/40 font-sans text-sm text-stone-700 dark:text-stone-300" />
        <span className="text-sm font-sans text-stone-400">分钟</span>
      </div>
      <Button onClick={() => startFocus(customMinutes)} className="w-full mt-4">
        <Play size={15} />
        开始专注
      </Button>
    </Card>
  )
}
