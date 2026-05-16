import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Header } from './Header'
import { BottomNav } from './BottomNav'
import { SideNav } from './SideNav'
import { Toast } from '@/components/ui/Toast'
import { TutorialOverlay } from '@/components/tutorial/TutorialOverlay'
import { useAppStore } from '@/stores/useAppStore'

export function AppLayout() {
  const theme = useAppStore(s => s.theme)
  const tutorialCompleted = useAppStore(s => s.tutorialCompleted)
  const tutorialActive = useAppStore(s => s.tutorialActive)
  const startTutorial = useAppStore(s => s.startTutorial)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  // Auto-start tutorial for first-time users
  useEffect(() => {
    if (!tutorialCompleted && !tutorialActive) {
      startTutorial()
    }
  }, [tutorialCompleted, tutorialActive, startTutorial])

  return (
    <div className="flex h-screen overflow-hidden">
      <SideNav />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <main className="flex-1 overflow-y-auto pb-16 lg:pb-0">
          <Outlet />
        </main>
        <BottomNav />
        <Toast />
        <TutorialOverlay />
      </div>
    </div>
  )
}
