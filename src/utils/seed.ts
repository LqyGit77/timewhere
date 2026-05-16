import { getDb } from '@/db/index'
import { addTimeEntry } from '@/db/timeEntryStore'
import { addGoal } from '@/db/goalStore'
import { addFocusSession } from '@/db/focusStore'
import { saveDailyReport } from '@/db/reportStore'
import { generateEncouragement } from './stats'
import dayjs from 'dayjs'

// Clear all existing data first
async function clearAllData() {
  const db = await getDb()
  const stores = ['timeEntries', 'goals', 'focusSessions', 'dailyReports'] as const
  for (const store of stores) {
    await db.clear(store)
  }
}

const COMMON_APPS = [
  { name: '抖音', category: 'entertainment' as const },
  { name: '微信', category: 'social' as const },
  { name: '哔哩哔哩', category: 'entertainment' as const },
  { name: '今日头条', category: 'news' as const },
  { name: '微博', category: 'social' as const },
  { name: '快手', category: 'entertainment' as const },
  { name: '淘宝', category: 'shopping' as const },
  { name: '王者荣耀', category: 'games' as const },
  { name: '知乎', category: 'education' as const },
  { name: '网易云音乐', category: 'music' as const },
  { name: 'Chrome', category: 'productivity' as const },
  { name: '钉钉', category: 'productivity' as const },
  { name: 'QQ音乐', category: 'music' as const },
  { name: '高德地图', category: 'other' as const },
  { name: '美团', category: 'other' as const },
]

// Realistic today timeline: hour -> list of (app, duration_minutes)
const TODAY_SCHEDULE: [number, string, number][] = [
  [8, '微信', 8],       // 早上看消息
  [8, '今日头条', 15],  // 刷新闻
  [9, '钉钉', 45],      // 工作
  [10, 'Chrome', 60],   // 工作查资料
  [11, '钉钉', 30],     // 工作沟通
  [12, '美团', 5],      // 点外卖
  [12, '哔哩哔哩', 25], // 午休
  [12, '微信', 10],     // 聊天
  [13, '知乎', 20],     // 摸鱼
  [14, 'Chrome', 45],   // 下午工作
  [15, '钉钉', 30],     // 开会
  [16, '微信', 10],     // 聊天
  [17, 'Chrome', 30],   // 收尾工作
  [18, '抖音', 20],     // 下班刷抖音
  [19, '王者荣耀', 40], // 打游戏
  [19, '微信', 15],     // 聊天
  [20, '哔哩哔哩', 35], // 看视频
  [20, '淘宝', 10],     // 逛淘宝
  [21, '抖音', 30],     // 睡前刷抖音
  [21, '微博', 15],     // 刷微博
  [22, 'QQ音乐', 20],   // 听歌
  [22, '微信', 8],      // 最后看消息
]

export async function seedDemoData() {
  try {
    console.log('🌱 清除旧数据...')
    await clearAllData()

  const now = dayjs()
  const todayStr = now.format('YYYY-MM-DD')

  console.log('📱 生成今天的数据...')

  // ---- 1. Today's time entries ----
  let todayTotal = 0
  for (const [hour, appName, duration] of TODAY_SCHEDULE) {
    const baseMinute = Math.floor(Math.random() * 40) // random minute within the hour
    const startTime = now.hour(hour).minute(baseMinute).second(0).valueOf()
    const endTime = startTime + duration * 60 * 1000
    const app = COMMON_APPS.find(a => a.name === appName)!

    await addTimeEntry({
      appName,
      category: app.category,
      startTime,
      endTime,
      duration,
      note: '',
      date: todayStr,
    })
    todayTotal += duration
  }

  // ---- 2. Past 6 days data ----
  for (let dayOffset = 6; dayOffset >= 1; dayOffset--) {
    const date = now.subtract(dayOffset, 'day')
    const dateStr = date.format('YYYY-MM-DD')

    // Generate 6-10 random entries per day
    const entriesCount = Math.floor(Math.random() * 5) + 6
    const shuffled = [...COMMON_APPS].sort(() => Math.random() - 0.5)
    const dayApps = shuffled.slice(0, entriesCount)

    let dayTotal = 0
    let cursor = date.hour(8).minute(0).valueOf()

    // Weighted random: apps more likely to appear multiple days
    const dayAppDurations = dayApps.map(app => {
      const duration = (() => {
        const r = Math.random()
        if (r < 0.3) return Math.floor(Math.random() * 10) + 3
        if (r < 0.6) return Math.floor(Math.random() * 30) + 15
        if (r < 0.85) return Math.floor(Math.random() * 45) + 30
        return Math.floor(Math.random() * 90) + 45
      })()
      return { app, duration }
    })

    for (const { app, duration } of dayAppDurations) {
      const startTime = cursor + Math.floor(Math.random() * 20 * 60 * 1000)
      const endTime = startTime + duration * 60 * 1000

      await addTimeEntry({
        appName: app.name,
        category: app.category,
        startTime,
        endTime,
        duration,
        note: '',
        date: dateStr,
      })
      dayTotal += duration
      cursor = endTime
    }

    // Past daily report
    const prevDateStr = date.subtract(1, 'day').format('YYYY-MM-DD')
    const prevTotal = Math.floor(Math.random() * 150) + 80
    const diff = prevTotal > 0 ? Math.round(((dayTotal - prevTotal) / prevTotal) * 100) : 0

    await saveDailyReport({
      date: dateStr,
      totalDuration: dayTotal,
      appBreakdown: Object.fromEntries(dayApps.map(a => [a.name, Math.floor(Math.random() * 50) + 5])),
      categoryBreakdown: {
        entertainment: Math.floor(dayTotal * 0.35),
        social: Math.floor(dayTotal * 0.2),
        games: Math.floor(dayTotal * 0.1),
        productivity: Math.floor(dayTotal * 0.2),
        education: Math.floor(dayTotal * 0.05),
        music: Math.floor(dayTotal * 0.05),
        shopping: Math.floor(dayTotal * 0.05),
      },
      previousDayTotal: prevTotal,
      previousDayDiff: diff,
      encouragement: generateEncouragement(diff),
      generatedAt: date.valueOf(),
    })

    // Focus sessions on most days
    if (Math.random() > 0.2) {
      await addFocusSession({
        plannedDuration: 25,
        actualDuration: Math.floor(Math.random() * 20) + 10,
        completed: Math.random() > 0.25,
        startTime: date.hour(10).minute(0).valueOf(),
        endTime: date.hour(10).minute(25).valueOf(),
        date: dateStr,
      })
    }
  }

  // ---- 3. Today's focus sessions ----
  await addFocusSession({
    plannedDuration: 25,
    actualDuration: 25,
    completed: true,
    startTime: now.hour(11).minute(0).valueOf(),
    endTime: now.hour(11).minute(25).valueOf(),
    date: todayStr,
  })
  await addFocusSession({
    plannedDuration: 25,
    actualDuration: 18,
    completed: false,
    startTime: now.hour(15).minute(30).valueOf(),
    endTime: now.hour(15).minute(48).valueOf(),
    date: todayStr,
  })

  // ---- 4. Yesterday's report for comparison ----
  const yesterdayStr = now.subtract(1, 'day').format('YYYY-MM-DD')
  const yesterdayTotal = Math.floor(Math.random() * 150) + 180
  await saveDailyReport({
    date: yesterdayStr,
    totalDuration: yesterdayTotal,
    appBreakdown: { '抖音': 55, '微信': 40, '哔哩哔哩': 35, 'Chrome': 50, '钉钉': 30 },
    categoryBreakdown: { entertainment: 90, social: 50, productivity: 80, games: 20 },
    previousDayTotal: 250,
    previousDayDiff: -12,
    encouragement: '不错！比昨天少了 12%，有进步！',
    generatedAt: now.subtract(1, 'day').valueOf(),
  })

  // ---- 5. Goals ----
  await addGoal({ targetType: 'app', targetValue: '抖音', dailyLimit: 60, enabled: true })
  await addGoal({ targetType: 'app', targetValue: '王者荣耀', dailyLimit: 90, enabled: true })
  await addGoal({ targetType: 'category', targetValue: 'entertainment', dailyLimit: 120, enabled: true })
  await addGoal({ targetType: 'app', targetValue: '微信', dailyLimit: 45, enabled: true })
  await addGoal({ targetType: 'app', targetValue: '哔哩哔哩', dailyLimit: 60, enabled: true })
  await addGoal({ targetType: 'category', targetValue: 'social', dailyLimit: 60, enabled: true })

  console.log('✅ 数据已生成！刷新页面查看效果')
  console.log(`📊 今日总使用: ${Math.floor(todayTotal / 60)}h${todayTotal % 60}m`)
  console.log(`🎯 已创建 5 个目标`)
  console.log(`🧘 已创建 2 条今日专注记录`)
  } catch (err) {
    console.error('❌ 生成数据失败:', err)
    throw err
  }
}
