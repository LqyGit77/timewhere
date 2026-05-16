import { useEffect } from 'react'
import { useFocusStore } from '@/stores/useFocusStore'
import { FocusTimer } from '@/components/focus/FocusTimer'
import { FocusHistory } from '@/components/focus/FocusHistory'
import { BrainCircuit } from 'lucide-react'

export default function FocusPage() {
  const restoreFocus = useFocusStore(s => s.restoreFocus)

  useEffect(() => {
    restoreFocus()
  }, [restoreFocus])

  return (
    <div className="p-5 max-w-2xl mx-auto space-y-5 animate-fade-in">
      <div className="flex items-center gap-2">
        <BrainCircuit size={18} className="text-warm-500" />
        <h2 className="text-lg font-serif font-bold text-stone-800 dark:text-stone-200">专注模式</h2>
      </div>
      <div data-tour="focus-timer"><FocusTimer /></div>
      <FocusHistory />
    </div>
  )
}
