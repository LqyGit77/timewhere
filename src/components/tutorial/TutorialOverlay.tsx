import { useState, useEffect, useRef, useCallback } from 'react'
import { useAppStore } from '@/stores/useAppStore'
import { useTimerStore } from '@/stores/useTimerStore'
import { tutorialSteps } from './tutorialSteps'
import { seedDemoData } from '@/utils/seed'
import { getAllEntries } from '@/db/timeEntryStore'
import type { TutorialStep } from '@/types/tutorial'

const SPOT_PADDING = 8
const SPOT_RADIUS = 14

export function TutorialOverlay() {
  const { tutorialActive, tutorialStep, nextStep, skipTutorial } = useAppStore()

  const [rect, setRect] = useState<DOMRect | null>(null)
  const [seeding, setSeeding] = useState(false)
  const [showWelcome, setShowWelcome] = useState(true)
  const [hasData, setHasData] = useState(false)
  const [checkingData, setCheckingData] = useState(true)

  const step = tutorialSteps[tutorialStep]

  useEffect(() => {
    if (!tutorialActive) return
    getAllEntries().then(all => {
      setHasData(all.length > 0)
      setCheckingData(false)
    })
  }, [tutorialActive])

  // Update spotlight position
  const updatePosition = useCallback(() => {
    if (!step) return
    const el = document.querySelector(step.targetSelector)
    setRect(el ? el.getBoundingClientRect() : null)
  }, [step])

  useEffect(() => {
    if (!tutorialActive || showWelcome || !step) return

    let attempts = 0
    const tryFind = () => {
      const el = document.querySelector(step.targetSelector)
      if (el) {
        setRect(el.getBoundingClientRect())
      } else if (attempts < 15) {
        attempts++
        setTimeout(tryFind, 200)
      }
    }
    tryFind()

    const onUpdate = () => updatePosition()
    window.addEventListener('scroll', onUpdate, true)
    window.addEventListener('resize', onUpdate)
    const observer = new MutationObserver(onUpdate)
    observer.observe(document.body, { childList: true, subtree: true, attributes: true })

    return () => {
      window.removeEventListener('scroll', onUpdate, true)
      window.removeEventListener('resize', onUpdate)
      observer.disconnect()
    }
  }, [tutorialActive, showWelcome, step, updatePosition, tutorialStep])

  // Auto-advance on click-element
  useEffect(() => {
    if (!tutorialActive || showWelcome || !step || step.actionType !== 'click-element') return
    const el = document.querySelector(step.targetSelector)
    if (!el) return
    const handler = (e: Event) => {
      if ((document.querySelector('[data-tour-tooltip]') as HTMLElement)?.contains(e.target as Node)) return
      nextStep()
    }
    el.addEventListener('click', handler, { capture: true })
    return () => el.removeEventListener('click', handler, { capture: true })
  }, [tutorialActive, showWelcome, step, nextStep])

  // Navigate steps
  useEffect(() => {
    if (!tutorialActive || showWelcome || !step || step.actionType !== 'navigate') return
    const el = document.querySelector(step.targetSelector)
    if (!el) return
    const handler = () => setTimeout(() => nextStep(), 500)
    el.addEventListener('click', handler)
    return () => el.removeEventListener('click', handler)
  }, [tutorialActive, showWelcome, step, nextStep])

  const handleStartTutorial = async () => {
    if (hasData) {
      setShowWelcome(false)
      nextStep()
      return
    }
    setSeeding(true)
    try {
      await seedDemoData()
      // Refresh dashboard data so it shows the full view with spotlight targets
      await useTimerStore.getState().loadTodayEntries()
      setShowWelcome(false)
      nextStep()
    } catch (err) {
      console.error('Seed failed:', err)
    } finally {
      setSeeding(false)
    }
  }

  if (!tutorialActive) return null

  // ── Welcome screen ──
  if (showWelcome) {
    if (checkingData) return null
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 animate-fade-in" style={{ transition: 'none' }}>
        <div className="bg-white dark:bg-stone-900 rounded-3xl p-8 max-w-sm w-full mx-4 text-center shadow-2xl" style={{ transition: 'none' }}>
          <div className="w-16 h-16 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center mx-auto mb-5">
            <svg className="w-8 h-8 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 0 0 1.5-.189m-1.5.189a6.01 6.01 0 0 1-1.5-.189m3.75 7.478a12.06 12.06 0 0 1-4.5 0m3.75 2.383a14.406 14.406 0 0 1-3 0M14.25 18v-.192c0-.983.658-1.823 1.508-2.316a7.5 7.5 0 1 0-7.517 0c.85.493 1.509 1.333 1.509 2.316V18" />
            </svg>
          </div>
          <h2 className="text-2xl font-serif font-bold text-stone-800 dark:text-stone-200 mb-2">欢迎来到时间去哪了</h2>
          <p className="text-sm text-stone-400 dark:text-stone-500 mb-8 leading-relaxed whitespace-pre-line">
            {hasData
              ? '带你快速了解各个功能的使用方法。'
              : '记录你的时间分配，了解数字生活轨迹。\n先为你生成示例数据，然后带你熟悉各个功能。'}
          </p>
          <button
            onClick={handleStartTutorial}
            disabled={seeding}
            className="w-full py-3 px-6 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white font-sans font-medium text-sm transition-all active:scale-[0.97] cursor-pointer"
          >
            {seeding ? '正在生成示例数据...' : '开始引导'}
          </button>
          <button onClick={skipTutorial} className="mt-3 text-sm text-stone-400 hover:text-stone-600 dark:hover:text-stone-300 font-sans cursor-pointer">
            跳过引导
          </button>
        </div>
      </div>
    )
  }

  if (!step || !step.targetSelector) return null

  return (
    <>
      {/* Spotlight SVG visual mask — pointer-events: none */}
      <svg className="fixed inset-0 z-[100] pointer-events-none" style={{ transition: 'none' }} aria-hidden="true">
        <defs>
          <mask id="tsm">
            <rect width="100%" height="100%" fill="white" />
            {rect && (
              <rect
                x={rect.left - SPOT_PADDING}
                y={rect.top - SPOT_PADDING}
                width={rect.width + SPOT_PADDING * 2}
                height={rect.height + SPOT_PADDING * 2}
                rx={SPOT_RADIUS} fill="black"
              />
            )}
          </mask>
        </defs>
        <rect width="100%" height="100%" fill="rgba(0,0,0,0.55)" mask="url(#tsm)" />
        {rect && (
          <rect
            x={rect.left - SPOT_PADDING} y={rect.top - SPOT_PADDING}
            width={rect.width + SPOT_PADDING * 2} height={rect.height + SPOT_PADDING * 2}
            rx={SPOT_RADIUS} fill="none" stroke="#d48430" strokeWidth="2.5" strokeOpacity="0.8"
          />
        )}
      </svg>

      {/* Click barriers — 4 transparent divs around the hole, only these catch clicks */}
      {rect && <ClickBarriers rect={rect} />}

      {/* Tooltip — always show even when target element not yet found */}
      {rect
        ? <TutorialTooltip step={step} rect={rect} onNext={nextStep} onSkip={skipTutorial} />
        : <TooltipFallback step={step} onNext={nextStep} onSkip={skipTutorial} />
      }

      {/* Progress dots */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-2 z-[110] pointer-events-none">
        {tutorialSteps.map((_, i) => (
          <div key={i}
            className={`rounded-full transition-all duration-300 ${
              i === tutorialStep ? 'w-2.5 h-2.5 bg-amber-500'
              : i < tutorialStep ? 'w-2 h-2 bg-amber-300'
              : 'w-2 h-2 bg-white/40'
            }`}
          />
        ))}
      </div>
    </>
  )
}

/** Four invisible click-catching divs placed around the spotlight hole */
function ClickBarriers({ rect }: { rect: DOMRect }) {
  // Add 1px gap to prevent overlap with spotlight hole at sub-pixel boundaries
  const GAP = 1
  const t = rect.top - SPOT_PADDING
  const b = rect.bottom + SPOT_PADDING
  const l = rect.left - SPOT_PADDING
  const r = rect.right + SPOT_PADDING

  return (
    <div className="fixed inset-0 z-[101]" style={{ transition: 'none', pointerEvents: 'none' }} aria-hidden="true">
      {/* Top bar — ends GAP px above the hole */}
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, height: Math.max(0, t - GAP), pointerEvents: 'auto' }} />
      {/* Bottom bar — starts GAP px below the hole */}
      <div style={{ position: 'fixed', top: Math.max(0, b + GAP), left: 0, right: 0, bottom: 0, pointerEvents: 'auto' }} />
      {/* Left bar — ends GAP px left of the hole */}
      <div style={{ position: 'fixed', top: Math.max(0, t), left: 0, width: Math.max(0, l - GAP), height: Math.max(0, b - t), pointerEvents: 'auto' }} />
      {/* Right bar — starts GAP px right of the hole */}
      <div style={{ position: 'fixed', top: Math.max(0, t), left: Math.max(0, r + GAP), right: 0, height: Math.max(0, b - t), pointerEvents: 'auto' }} />
    </div>
  )
}

/** Fallback tooltip when spotlight target element is not yet in the DOM */
function TooltipFallback({ step, onNext, onSkip }: {
  step: TutorialStep; onNext: () => void; onSkip: () => void
}) {
  return (
    <div data-tour-tooltip
      className="fixed z-[110] animate-scale-in"
      style={{
        left: '50%', top: '50%',
        transform: 'translate(-50%, -50%)',
        maxWidth: 'min(320px, calc(100vw - 32px))',
        transition: 'none',
      }}
    >
      <div className="bg-white dark:bg-stone-800 rounded-xl shadow-xl border border-amber-200/60 dark:border-amber-700/40 p-4 relative">
        <p className="font-serif font-bold text-stone-800 dark:text-stone-200 text-base mb-1">{step.title}</p>
        <p className="text-sm text-stone-500 dark:text-stone-400 leading-relaxed mb-3">{step.description}</p>
        <div className="flex items-center justify-between">
          <button onClick={onSkip} className="text-xs text-stone-400 hover:text-stone-600 dark:hover:text-stone-300 font-sans cursor-pointer">跳过</button>
          <button onClick={onNext}
            className="px-4 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-sm font-sans font-medium transition-all active:scale-[0.97] cursor-pointer">
            下一步
          </button>
        </div>
      </div>
    </div>
  )
}

/** Tooltip bubble with arrow pointing at spotlight target */
function TutorialTooltip({ step, rect, onNext, onSkip }: {
  step: TutorialStep; rect: DOMRect; onNext: () => void; onSkip: () => void
}) {
  const gap = 12
  const arrowSize = 10

  const getStyle = (): React.CSSProperties => {
    switch (step.placement) {
      case 'top': return { left: rect.left + rect.width / 2, top: rect.top - gap, transform: 'translate(-50%,-100%)' }
      case 'bottom': return { left: rect.left + rect.width / 2, top: rect.bottom + gap, transform: 'translate(-50%,0)' }
      case 'left': return { left: rect.left - gap, top: rect.top + rect.height / 2, transform: 'translate(-100%,-50%)' }
      case 'right': return { left: rect.right + gap, top: rect.top + rect.height / 2, transform: 'translate(0,-50%)' }
    }
  }

  const arrowDir = step.placement === 'top' ? 'bottom' : step.placement === 'bottom' ? 'top' : step.placement === 'left' ? 'right' : 'left'

  return (
    <div data-tour-tooltip
      className="fixed z-[110] animate-scale-in pointer-events-auto"
      style={{ ...getStyle(), maxWidth: 'min(320px, calc(100vw - 32px))', transition: 'none' }}
    >
      <div className="bg-white dark:bg-stone-800 rounded-xl shadow-xl border border-amber-200/60 dark:border-amber-700/40 p-4 relative">
        <div className="absolute w-0 h-0 pointer-events-none"
          style={{
            [arrowDir]: -arrowSize,
            left: (step.placement === 'top' || step.placement === 'bottom') ? '50%' : undefined,
            top: (step.placement === 'left' || step.placement === 'right') ? '50%' : undefined,
            transform: (step.placement === 'top' || step.placement === 'bottom') ? 'translateX(-50%)' : 'translateY(-50%)',
            borderWidth: arrowSize, borderStyle: 'solid',
            borderColor: step.placement === 'bottom' ? 'transparent transparent white transparent'
              : step.placement === 'top' ? 'white transparent transparent transparent'
              : step.placement === 'left' ? 'transparent transparent transparent white'
              : 'transparent white transparent transparent',
          }}
        />
        <p className="font-serif font-bold text-stone-800 dark:text-stone-200 text-base mb-1">{step.title}</p>
        <p className="text-sm text-stone-500 dark:text-stone-400 leading-relaxed mb-3">{step.description}</p>
        <div className="flex items-center justify-between">
          <button onClick={onSkip} className="text-xs text-stone-400 hover:text-stone-600 dark:hover:text-stone-300 font-sans cursor-pointer">跳过</button>
          <button onClick={onNext}
            className="px-4 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-sm font-sans font-medium transition-all active:scale-[0.97] cursor-pointer">
            下一步
          </button>
        </div>
      </div>
    </div>
  )
}
