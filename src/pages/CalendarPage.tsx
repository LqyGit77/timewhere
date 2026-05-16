import { CalendarGrid } from '@/components/calendar/CalendarGrid'
import { CalendarRange } from 'lucide-react'

export default function CalendarPage() {
  return (
    <div className="p-5 max-w-2xl mx-auto animate-fade-in">
      <div className="flex items-center gap-2 mb-5">
        <CalendarRange size={18} className="text-warm-500" />
        <h2 className="text-lg font-serif font-bold text-stone-800 dark:text-stone-200">日历视图</h2>
      </div>
      <CalendarGrid />
    </div>
  )
}
