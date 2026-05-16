import { useEffect } from 'react'
import { useAppStore } from '@/stores/useAppStore'
import { AlertCircle, CheckCircle, Info, X } from 'lucide-react'

const icons = {
  info: <Info size={16} />,
  warning: <AlertCircle size={16} />,
  success: <CheckCircle size={16} />,
}

const colors = {
  info: 'bg-warm-600',
  warning: 'bg-amber-500',
  success: 'bg-sage-500',
}

export function Toast() {
  const toast = useAppStore(s => s.toast)
  const hideToast = useAppStore(s => s.hideToast)

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(hideToast, 4000)
      return () => clearTimeout(timer)
    }
  }, [toast, hideToast])

  if (!toast) return null

  return (
    <div className={`fixed bottom-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5
      ${colors[toast.type]} text-white px-4 py-2.5 rounded-xl shadow-lg animate-slide-up font-sans`}>
      {icons[toast.type]}
      <span className="text-sm font-medium">{toast.message}</span>
      <button onClick={hideToast} className="ml-1 p-0.5 hover:opacity-80 cursor-pointer">
        <X size={14} />
      </button>
    </div>
  )
}
