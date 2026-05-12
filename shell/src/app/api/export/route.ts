import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'
import { format, subDays } from 'date-fns'

export async function POST(request: NextRequest) {
  try {
    const { type } = await request.json() as { type: 'monthly' | 'investment' | 'full' }
    const db = createServerClient()
    const today = format(new Date(), 'yyyy-MM-dd')
    const month = format(new Date(), 'yyyy-MM')
    const thirtyDaysAgo = format(subDays(new Date(), 30), 'yyyy-MM-dd')

    if (type === 'monthly') {
      const [{ data: transactions }, { data: budgets }] = await Promise.all([
        db.from('transactions').select('amount, category').gte('date', `${month}-01`),
        db.from('budgets').select('*').eq('month', month),
      ])

      const spentByCategory: Record<string, number> = {}
      for (const t of transactions ?? []) {
        if (t.amount < 0) spentByCategory[t.category] = (spentByCategory[t.category] ?? 0) + Math.abs(t.amount)
      }

      const rows = (budgets ?? []).map(b => ({
        Category: b.category,
        'Amount Spent': (spentByCategory[b.category] ?? 0).toFixed(2),
        'Budget Limit': b.monthly_limit,
        Difference: (b.monthly_limit - (spentByCategory[b.category] ?? 0)).toFixed(2),
      }))

      return NextResponse.json({ data: rows, filename: `monthly-summary-${month}.csv` })
    }

    if (type === 'investment') {
      const { data } = await db.from('investments').select('*')
      return NextResponse.json({ data: data ?? [], filename: `investments-${today}.csv` })
    }

    // full
    const { data } = await db.from('transactions').select('*').gte('date', thirtyDaysAgo).order('date', { ascending: false })
    return NextResponse.json({ data: data ?? [], filename: `transactions-${today}.csv` })
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 })
  }
}