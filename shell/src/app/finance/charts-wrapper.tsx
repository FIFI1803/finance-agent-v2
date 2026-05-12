'use client'
import { useEffect, useState } from 'react'
import { SpendingDonut, MonthlyBarChart } from '@/components/finance/charts'

interface ChartData {
  spendByCategory: { category: string; spent: number }[]
  monthlyTrend: { month: string; income: number; spend: number }[]
}

export function FinanceCharts() {
  const [data, setData] = useState<ChartData | null>(null)

  useEffect(() => {
    fetch('/api/finance/charts').then(r => r.json()).then(setData)
  }, [])

  if (!data) return null
  if (!data.spendByCategory.length && !data.monthlyTrend.length) return null

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {data.spendByCategory.length > 0 && (
        <div className="rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-5">
          <h2 className="text-xs font-medium uppercase tracking-wider text-zinc-500 mb-4">Spending by Category</h2>
          <SpendingDonut data={data.spendByCategory} />
        </div>
      )}
      {data.monthlyTrend.length > 1 && (
        <div className="rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-5">
          <h2 className="text-xs font-medium uppercase tracking-wider text-zinc-500 mb-4">Income vs Spend (6mo)</h2>
          <MonthlyBarChart data={data.monthlyTrend} />
        </div>
      )}
    </div>
  )
}