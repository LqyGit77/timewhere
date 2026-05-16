import { useState } from 'react'
import { useTimerStore } from '@/stores/useTimerStore'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { CATEGORIES } from '@/types/timeEntry'
import type { Category } from '@/types/timeEntry'
import { addTimeEntry } from '@/db/timeEntryStore'
import { today } from '@/utils/time'
import dayjs from 'dayjs'
import { Plus } from 'lucide-react'

interface Props {
  onClose?: () => void
}

export function ManualEntryForm({ onClose }: Props) {
  const loadTodayEntries = useTimerStore(s => s.loadTodayEntries)
  const [appName, setAppName] = useState('')
  const [category, setCategory] = useState<Category>('other')
  const [startTime, setStartTime] = useState(dayjs().subtract(1, 'hour').format('HH:mm'))
  const [endTime, setEndTime] = useState(dayjs().format('HH:mm'))
  const [note, setNote] = useState('')

  const handleSubmit = async () => {
    const name = appName.trim()
    if (!name) return
    const todayStr = today()
    const start = dayjs(`${todayStr} ${startTime}`).valueOf()
    const end = dayjs(`${todayStr} ${endTime}`).valueOf()
    if (end <= start) { alert('结束时间必须晚于开始时间'); return }

    await addTimeEntry({
      appName: name, category, startTime: start, endTime: end,
      duration: Math.round((end - start) / 60000), note, date: todayStr,
    })
    setAppName('')
    setNote('')
    loadTodayEntries()
    onClose?.()
  }

  return (
    <Card>
      <h3 className="font-sans text-xs font-medium text-stone-500 tracking-wide uppercase mb-4 flex items-center gap-2">
        <Plus size={13} className="text-warm-500" />
        手动添加
      </h3>
      <div className="space-y-3.5">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-sans text-stone-400 mb-1.5">App 名称</label>
            <input type="text" value={appName} onChange={e => setAppName(e.target.value)} placeholder="App 名称"
              className="w-full px-3.5 py-2.5 rounded-lg border border-warm-200/60 dark:border-stone-700/60 bg-white dark:bg-stone-800 text-stone-700 dark:text-stone-300 placeholder-stone-300 focus:outline-none focus:ring-2 focus:ring-warm-400/40 font-sans text-sm" />
          </div>
          <div>
            <label className="block text-xs font-sans text-stone-400 mb-1.5">类别</label>
            <select value={category} onChange={e => setCategory(e.target.value as Category)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-warm-200/60 dark:border-stone-700/60 bg-white dark:bg-stone-800 text-stone-700 dark:text-stone-300 focus:outline-none focus:ring-2 focus:ring-warm-400/40 font-sans text-sm">
              {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-sans text-stone-400 mb-1.5">开始</label>
            <input type="time" value={startTime} onChange={e => setStartTime(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-warm-200/60 dark:border-stone-700/60 bg-white dark:bg-stone-800 text-stone-700 focus:outline-none focus:ring-2 focus:ring-warm-400/40 font-sans text-sm" />
          </div>
          <div>
            <label className="block text-xs font-sans text-stone-400 mb-1.5">结束</label>
            <input type="time" value={endTime} onChange={e => setEndTime(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-warm-200/60 dark:border-stone-700/60 bg-white dark:bg-stone-800 text-stone-700 focus:outline-none focus:ring-2 focus:ring-warm-400/40 font-sans text-sm" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-sans text-stone-400 mb-1.5">备注</label>
          <input type="text" value={note} onChange={e => setNote(e.target.value)} placeholder="备注"
            className="w-full px-3.5 py-2.5 rounded-lg border border-warm-200/60 dark:border-stone-700/60 bg-white dark:bg-stone-800 text-stone-700 placeholder-stone-300 focus:outline-none focus:ring-2 focus:ring-warm-400/40 font-sans text-sm" />
        </div>
        <Button onClick={handleSubmit} disabled={!appName.trim()} className="w-full">添加记录</Button>
      </div>
    </Card>
  )
}
