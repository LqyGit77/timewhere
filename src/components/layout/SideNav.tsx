import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Timer, CalendarRange, Target, BrainCircuit, FileText } from 'lucide-react'
import { ThemeSwitcher } from '@/components/ui/ThemeSwitcher'

const items = [
  { to: '/', icon: LayoutDashboard, label: '概览' },
  { to: '/log', icon: Timer, label: '时间记录' },
  { to: '/calendar', icon: CalendarRange, label: '日历' },
  { to: '/goals', icon: Target, label: '目标管理' },
  { to: '/focus', icon: BrainCircuit, label: '专注模式' },
  { to: '/report', icon: FileText, label: '每日报告' },
]

export function SideNav() {
  return (
    <aside className="hidden lg:flex flex-col w-60 border-r border-warm-200/50 dark:border-stone-800/50 bg-white/80 dark:bg-stone-900/80 h-full">
      <div className="p-6 pb-5">
        <div className="flex items-center gap-2.5 mb-1">
          <div className="w-3 h-3 rounded-full bg-warm-500" />
          <h2 className="text-lg font-serif font-bold text-stone-800 dark:text-stone-200 tracking-tight">
            时间去哪了
          </h2>
        </div>
        <p className="text-xs text-stone-400 dark:text-stone-500 ml-5 font-sans">让每一秒都有价值</p>
      </div>
      <div className="editorial-divider mx-5 mb-4" />
      <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto">
        {items.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all duration-200
              ${isActive
                ? 'bg-warm-100 dark:bg-warm-900/20 text-warm-700 dark:text-warm-400'
                : 'text-stone-500 dark:text-stone-500 hover:text-stone-700 dark:hover:text-stone-300 hover:bg-warm-50 dark:hover:bg-stone-800/50'}`
            }
          >
            <item.icon size={17} strokeWidth={1.5} />
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-warm-200/50 dark:border-stone-800/50">
        <ThemeSwitcher />
      </div>
    </aside>
  )
}
