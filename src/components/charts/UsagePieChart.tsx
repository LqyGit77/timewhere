import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { getCategoryInfo } from '@/types/timeEntry'
import type { TimeEntry } from '@/types/timeEntry'
import { summarizeByApp } from '@/utils/stats'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'

interface Props {
  entries: TimeEntry[]
  totalMinutes: number
}

export function UsagePieChart({ entries, totalMinutes }: Props) {
  const data = summarizeByApp(entries, totalMinutes)
    .filter(d => d.totalMinutes > 0)
    .map(d => ({
      name: d.appName,
      value: d.totalMinutes,
      color: getCategoryInfo(d.category as any).color,
    }))

  if (data.length === 0) {
    return (
      <Card>
        <h3 className="font-medium text-stone-500 mb-2 font-sans text-xs tracking-wide uppercase">使用分布</h3>
        <EmptyState title="暂无数据" description="开始记录后这里会显示图表" />
      </Card>
    )
  }

  return (
    <Card>
      <h3 className="font-medium text-stone-500 mb-3 font-sans text-xs tracking-wide uppercase">使用分布</h3>
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie
            data={data}
            cx="40%"
            cy="50%"
            innerRadius={45}
            outerRadius={80}
            paddingAngle={3}
            dataKey="value"
          >
            {data.map((entry, i) => (
              <Cell key={i} fill={entry.color} stroke="none" />
            ))}
          </Pie>
          <Tooltip
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null
              const d = payload[0]
              return (
                <div className="bg-white dark:bg-stone-800 px-3 py-2 rounded-lg shadow-lg text-sm font-sans border border-warm-200/50 dark:border-stone-700/50">
                  <span className="font-medium text-stone-700 dark:text-stone-200">{d.name}</span>
                  <span className="text-stone-400 mx-1">·</span>
                  <span className="font-mono text-warm-600 dark:text-warm-400">{d.value} 分钟</span>
                </div>
              )
            }}
          />
          <Legend
            layout="vertical"
            verticalAlign="middle"
            align="right"
            iconSize={7}
            wrapperStyle={{ fontSize: 12, paddingLeft: 10, color: '#57534e' }}
            formatter={(value: string) => (
              <span className="text-stone-600 dark:text-stone-400 font-sans">{value}</span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </Card>
  )
}
