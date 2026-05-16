export interface TutorialStep {
  id: string
  /** CSS selector for the element to highlight */
  targetSelector: string
  /** Tooltip title */
  title: string
  /** Tooltip description */
  description: string
  /** Tooltip position relative to target */
  placement: 'top' | 'bottom' | 'left' | 'right'
  /** Type of user interaction required */
  actionType: 'auto' | 'click-element' | 'navigate'
  /** Target route for navigate steps */
  navigateTo?: string
  /** Run before entering this step */
  beforeStep?: () => Promise<void>
}

export interface TutorialState {
  completed: boolean
  active: boolean
  step: number
}
