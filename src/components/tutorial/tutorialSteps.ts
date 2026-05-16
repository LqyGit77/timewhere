import type { TutorialStep } from '@/types/tutorial'

export const WELCOME_STEP: TutorialStep = {
  id: 'welcome',
  targetSelector: '',
  title: '欢迎来到时间去哪了',
  description: '先为你生成一些示例数据，然后带你快速了解各个功能。',
  placement: 'bottom',
  actionType: 'click-element',
}

export const tutorialSteps: TutorialStep[] = [
  {
    id: 'hero-stats',
    targetSelector: '[data-tour="hero-stats"]',
    title: '今日概览',
    description: '这里展示你今天的时间总使用量，以及和昨天相比的变化。一眼就能掌握自己的时间花费。',
    placement: 'bottom',
    actionType: 'click-element',
  },
  {
    id: 'charts',
    targetSelector: '[data-tour="charts-section"]',
    title: '使用分析',
    description: '饼图展示各类 App 的使用占比，柱状图回顾过去一周的趋势。帮你发现时间都去哪了。',
    placement: 'bottom',
    actionType: 'click-element',
  },
  {
    id: 'nav-log',
    targetSelector: '[data-tour="nav-log"]',
    title: '记录时间',
    description: '点击「记录」按钮，开始手动计时或添加时间条目。这是最常用的功能。',
    placement: 'top',
    actionType: 'navigate',
  },
  {
    id: 'timer-control',
    targetSelector: '[data-tour="timer-control"]',
    title: '开始计时',
    description: '输入 App 名称，选择类别，然后点击「开始」按钮试一试。',
    placement: 'bottom',
    actionType: 'click-element',
  },
  {
    id: 'nav-goals',
    targetSelector: '[data-tour="nav-goals"]',
    title: '设定目标',
    description: '接下来看看「目标」功能——给每个 App 设定每日使用上限。',
    placement: 'top',
    actionType: 'navigate',
  },
  {
    id: 'goals-list',
    targetSelector: '[data-tour="goals-list"]',
    title: '目标管理',
    description: '示例数据中已经包含了一些目标。你可以在这里添加、修改或删除目标，帮助自己控制使用时间。',
    placement: 'bottom',
    actionType: 'click-element',
  },
  {
    id: 'nav-focus',
    targetSelector: '[data-tour="nav-focus"]',
    title: '专注模式',
    description: '最后看看「专注模式」——番茄钟计时器，帮助你集中注意力。',
    placement: 'top',
    actionType: 'navigate',
  },
  {
    id: 'focus-timer',
    targetSelector: '[data-tour="focus-timer"]',
    title: '专注计时',
    description: '设定专注时长，开始计时。在专注期间不受干扰，提高工作效率。',
    placement: 'bottom',
    actionType: 'click-element',
  },
]
