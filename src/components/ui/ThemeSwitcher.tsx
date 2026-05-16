import { useAppStore, type ThemeId } from '@/stores/useAppStore'

const themes: { id: ThemeId; label: string; color: string; colors: string[] }[] = [
  { id: 'warm', label: '暖色', color: '#b8842e', colors: ['#fdf8ed', '#b8842e', '#7d531e'] },
  { id: 'glass', label: '玻璃', color: '#a78bfa', colors: ['#f0ecff', '#a78bfa', '#7c3aed'] },
  { id: 'zen', label: '留白', color: '#9a8e78', colors: ['#efece4', '#9a8e78', '#5a4e38'] },
  { id: 'cyberpunk', label: '霓虹', color: '#00f0ff', colors: ['#1a1a3a', '#00f0ff', '#ff00aa'] },
  { id: 'linear', label: '极简', color: '#5e6ad2', colors: ['#1a1a1a', '#5e6ad2', '#4a55b0'] },
]

export function ThemeSwitcher() {
  const { theme, setTheme } = useAppStore()

  return (
    <div className="px-4 py-3">
      <p className="text-[10px] font-sans font-medium text-stone-400 dark:text-stone-500 tracking-wide uppercase mb-3">
        主题风格
      </p>
      <div className="flex items-center gap-2.5">
        {themes.map(t => (
          <button
            key={t.id}
            onClick={() => setTheme(t.id)}
            title={t.label}
            className="relative group cursor-pointer"
          >
            {/* Ring */}
            <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200
              ${theme === t.id
                ? 'ring-2 ring-warm-500 ring-offset-2 ring-offset-warm-50 dark:ring-offset-stone-950'
                : 'ring-1 ring-transparent hover:ring-stone-300 dark:hover:ring-stone-600'}`}
            >
              {/* Base color circle */}
              <div
                className="w-6 h-6 rounded-full flex items-center justify-center overflow-hidden"
                style={{ background: t.color }}
              >
                {theme === t.id && (
                  <svg viewBox="0 0 12 12" className="w-3 h-3">
                    <path d="M2 6l3 3 5-5" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                )}
              </div>
            </div>
            {/* Label */}
            <span className={`block text-[8px] text-center font-sans mt-1 tracking-wider
              ${theme === t.id ? 'text-warm-600 dark:text-warm-400 font-medium' : 'text-stone-400 dark:text-stone-500'}`}>
              {t.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
