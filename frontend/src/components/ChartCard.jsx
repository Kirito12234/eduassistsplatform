import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import AppCard from './ui/AppCard.jsx'

function CustomTooltip({ active, label, payload }) {
  if (!active || !payload?.length) {
    return null
  }

  const sessions = payload.find((entry) => entry.dataKey === 'sessions')?.value
  const studyHours = payload.find((entry) => entry.dataKey === 'studyHours')?.value

  return (
    <div className="rounded-2xl border border-line bg-panel px-4 py-3 shadow-lg">
      <p className="text-sm font-semibold text-ink">{label}</p>
      <div className="mt-2 space-y-1 text-sm text-muted">
        <p>Sessions: {sessions}</p>
        <p>Study hours: {studyHours}</p>
      </div>
    </div>
  )
}

function ChartCard({ data }) {
  return (
    <AppCard
      eyebrow="Engagement analytics"
      title="Weekly session rhythm"
      description="A lightweight performance view for academic teams tracking tutoring load and study time across the week."
    >
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data}>
            <defs>
              <linearGradient id="hoursGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8B5CF6" stopOpacity={0.32} />
                <stop offset="100%" stopColor="#8B5CF6" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="4 10" stroke="var(--line)" vertical={false} />
            <XAxis
              dataKey="day"
              tickLine={false}
              axisLine={false}
              tick={{ fill: 'var(--muted)', fontSize: 12 }}
            />
            <YAxis
              yAxisId="left"
              tickLine={false}
              axisLine={false}
              tick={{ fill: 'var(--muted)', fontSize: 12 }}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              tickLine={false}
              axisLine={false}
              tick={{ fill: 'var(--muted)', fontSize: 12 }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              yAxisId="right"
              type="monotone"
              dataKey="studyHours"
              stroke="#8B5CF6"
              strokeWidth={2}
              fill="url(#hoursGradient)"
            />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="sessions"
              stroke="#4F46E5"
              strokeWidth={3}
              dot={{ fill: '#4F46E5', r: 4 }}
              activeDot={{ r: 6, stroke: '#E0E7FF', strokeWidth: 3 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </AppCard>
  )
}

export default ChartCard
