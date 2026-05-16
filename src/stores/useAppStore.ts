import { create } from 'zustand'
import type { TutorialState } from '@/types/tutorial'

export type ThemeId = 'warm' | 'glass' | 'zen' | 'cyberpunk' | 'linear'

const TUTORIAL_KEY = 'tw-tutorial'

interface AppState {
  isSidebarOpen: boolean
  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void
  toast: { message: string; type: 'info' | 'warning' | 'success' } | null
  showToast: (message: string, type?: 'info' | 'warning' | 'success') => void
  hideToast: () => void
  theme: ThemeId
  setTheme: (theme: ThemeId) => void
  // Tutorial
  tutorialActive: boolean
  tutorialStep: number
  tutorialCompleted: boolean
  startTutorial: () => void
  nextStep: () => void
  skipTutorial: () => void
  completeTutorial: () => void
}

function getInitialTheme(): ThemeId {
  if (typeof window === 'undefined') return 'warm'
  const saved = localStorage.getItem('tw-theme')
  if (saved === 'warm' || saved === 'glass' || saved === 'zen' || saved === 'cyberpunk' || saved === 'linear') {
    return saved
  }
  return 'warm'
}

function getInitialTutorial(): TutorialState {
  if (typeof window === 'undefined') return { completed: false, active: false, step: 0 }
  try {
    const saved = localStorage.getItem(TUTORIAL_KEY)
    if (saved) return JSON.parse(saved)
  } catch {}
  return { completed: false, active: false, step: 0 }
}

function saveTutorial(state: TutorialState) {
  localStorage.setItem(TUTORIAL_KEY, JSON.stringify(state))
}

export const useAppStore = create<AppState>((set, get) => {
  const initialTutorial = getInitialTutorial()

  return {
    isSidebarOpen: false,
    toggleSidebar: () => set(s => ({ isSidebarOpen: !s.isSidebarOpen })),
    setSidebarOpen: (open) => set({ isSidebarOpen: open }),
    toast: null,
    showToast: (message, type = 'info') => set({ toast: { message, type } }),
    hideToast: () => set({ toast: null }),
    theme: getInitialTheme(),
    setTheme: (theme) => {
      localStorage.setItem('tw-theme', theme)
      document.documentElement.dataset.theme = theme
      set({ theme })
    },

    // Tutorial state
    tutorialActive: initialTutorial.active,
    tutorialStep: initialTutorial.step,
    tutorialCompleted: initialTutorial.completed,

    startTutorial: () => {
      const state: TutorialState = { completed: false, active: true, step: 0 }
      saveTutorial(state)
      set({ tutorialActive: true, tutorialStep: 0, tutorialCompleted: false })
    },

    nextStep: () => {
      const { tutorialStep, tutorialActive } = get()
      if (!tutorialActive) return
      const next = tutorialStep + 1
      if (next >= 8) {
        // Last step completed
        const state: TutorialState = { completed: true, active: false, step: 0 }
        saveTutorial(state)
        set({ tutorialActive: false, tutorialStep: 0, tutorialCompleted: true })
      } else {
        const state: TutorialState = { completed: false, active: true, step: next }
        saveTutorial(state)
        set({ tutorialActive: true, tutorialStep: next, tutorialCompleted: false })
      }
    },

    skipTutorial: () => {
      const state: TutorialState = { completed: true, active: false, step: 0 }
      saveTutorial(state)
      set({ tutorialActive: false, tutorialStep: 0, tutorialCompleted: true })
    },

    completeTutorial: () => {
      const state: TutorialState = { completed: true, active: false, step: 0 }
      saveTutorial(state)
      set({ tutorialActive: false, tutorialStep: 0, tutorialCompleted: true })
    },
  }
})
