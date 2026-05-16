import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Timer, CalendarRange, Target, BrainCircuit } from 'lucide-react'

const items = [
  { to: '/', icon: LayoutDashboard, label: '概览', tour: undefined },
  { to: '/log', icon: Timer, label: '记录', tour: 'nav-log' },
  { to: '/calendar', icon: CalendarRange, label: '日历', tour: undefined },
  { to: '/goals', icon: Target, label: '目标', tour: 'nav-goals' },
  { to: '/focus', icon: BrainCircuit, label: '专注', tour: 'nav-focus' },
]

export function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 bg-white/90 dark:bg-stone-900/90 backdrop-blur-md border-t border-warm-200/60 dark:border-stone-800/60
      flex lg:hidden items-center justify-around safe-area-bottom">
      {items.map(item => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === '/'}
          {...(item.tour ? { 'data-tour': item.tour } : {})}
          className={({ isActive }) =>
            `flex flex-col items-center py-2.5 px-3 min-w-0 transition-all duration-200
            ${isActive ? 'text-warm-600 dark:text-warm-400 scale-105' : 'text-stone-400 dark:text-stone-600 hover:text-stone-500'}`}
        >
          <item.icon size={20} strokeWidth={1.5} />
          <span className="text-[10px] mt-1 font-medium tracking-wide">{item.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
