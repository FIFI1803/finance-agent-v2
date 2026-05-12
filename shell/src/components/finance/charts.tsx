'use client'

const PALETTE = [
  '#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6',
  '#06b6d4', '#f97316', '#ec4899', '#84cc16', '#14b8a6',
]

export function SpendingDonut({ data }: { data: { category: string; spent: number }[] }) {
  const total = data.reduce((s, d) => s + d.spent, 0)
  if (total === 0) return <div className="text-zinc-600 text-sm">No spend data</div>

  let offset = 0
  const radius = 60
  const cx = 80
  const cy = 80
  const circumference = 2 * Math.PI * radius

  const slices = data.map((d, i) => {
    const pct = d.spent / total
    const dashArray = `${pct * circumference} ${circumference}`
    const slice = { ...d, pct, dashArray, dashOffset: -offset * circumference, color: PALETTE[i % PALETTE.length] }
    offset += pct
    return slice
  })

  return (
    <div className="flex items-center gap-6">
      <svg width="160" height="160" viewBox="0 0 160 160">
        {slices.map((s, i) => (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r={radius}
            fill="none"
            stroke={s.color}
            strokeWidth="20"
            strokeDasharray={s.dashArray}
            strokeDashoffset={s.dashOffset}
            transform="rotate(-90 80 80)"
          />
        ))}
        <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle" fill="white" fontSize="13" fontWeight="bold">
          €{Math.round(total)}
        </text>
      </svg>
      <ul className="space-y-1.5 text-xs">
        {slices.map((s, i) => (
          <li key={i} className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
            <span className="text-zinc-400">{s.category}</span>
            <span className="text-zinc-500 ml-auto pl-4">€{s.spent.toFixed(0)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function MonthlyBarChart({ data }: { data: { month: string; income: number; spend: number }[] }) {
  const max = Math.max(...data.flatMap(d => [d.income, d.spend]), 1)

  return (
    <div className="flex items-end gap-2 h-32">
      {data.map((d, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1">
          <div className="w-full flex gap-0.5 items-end h-24">
            <div
              className="flex-1 bg-emerald-500/60 rounded-t"
              style={{ height: `${(d.income / max) * 100}%` }}
              title={`Income €${d.income.toFixed(0)}`}
            />
            <div
              className="flex-1 bg-red-500/60 rounded-t"
              style={{ height: `${(d.spend / max) * 100}%` }}
              title={`Spend €${d.spend.toFixed(0)}`}
            />
          </div>
          <span className="text-zinc-600 text-xs">{d.month.slice(5)}</span>
        </div>
      ))}
    </div>
  )
}
