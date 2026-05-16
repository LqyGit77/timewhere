import type { ReactNode } from 'react'
import { useEffect } from 'react'
import { X } from 'lucide-react'

interface ModalProps {
  open: boolean
  onClose: () => void
  title?: string
  children: ReactNode
}

export function Modal({ open, onClose, title, children }: ModalProps) {
  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden'
    else document.body.style.overflow = ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white dark:bg-stone-900 rounded-2xl shadow-xl w-full max-w-md max-h-[80vh] overflow-y-auto animate-scale-in">
        <div className="flex items-center justify-between p-5 border-b border-warm-100 dark:border-stone-800">
          {title && <h2 className="text-base font-serif font-bold text-stone-700 dark:text-stone-300">{title}</h2>}
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-warm-100 dark:hover:bg-stone-800 text-stone-400 transition-colors cursor-pointer">
            <X size={18} />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}
