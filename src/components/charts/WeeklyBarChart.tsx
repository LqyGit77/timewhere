import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { Card } from '@/components/ui/Card'
import dayjs from 'dayjs'
import { formatDurationShort } from '@/utils/time'
import { EmptyState } from '@/components/ui/EmptyState'

interface Props {
  dates: string[]
  data: number[]
}

export function WeeklyBarChart({ dates, data }: Props) {
  const chartData = dates.map((d, i) => ({
    label: dayjs(d).format('dd'),
    minutes: data[i],
    date: d,
  }))

  const hasData = data.some(d => d > 0)

  if (!hasData) {
    return (
      <Card>
        <h3 className="font-medium text-stone-500 mb-2 font-sans text-xs tracking-wide uppercase">近 7 天趋势</h3>
        <EmptyState title="暂无数据" />
      </Card>
    )
  }

  return (
    <Card>
      <h3 className="font-medium text-stone-500 mb-3 font-sans text-xs tracking-wide uppercase">近 7 天趋势</h3>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={chartData} barCategoryGap="30%">
          <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#a8a29e' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: '#a8a29e' }} tickFormatter={v => `${v}m`} axisLine={false} tickLine={false} />
          <Tooltip
            content={({ active, payload, label }) => {
              if (!active || !payload?.length) return null
              return (
                <div className="bg-white dark:bg-stone-800 px-3 py-2 rounded-lg shadow-lg text-sm font-sans border border-warm-200/50 dark:border-stone-700/50">
                  <p className="text-stone-400 text-xs mb-0.5">{label}</p>
                  <p className="font-medium text-stone-700 dark:text-stone-200">{payload[0].value} 分钟</p>
                </div>
              )
            }}
          />
          <Bar dataKey="minutes" fill="var(--color-warm-500, #b8842e)" radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  )
}
