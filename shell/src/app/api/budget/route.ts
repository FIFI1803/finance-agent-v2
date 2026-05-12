import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'
import type { Category } from '@/lib/types'
import { format } from 'date-fns'

export async function GET(request: NextRequest) {
  try {
    const db = createServerClient()
    const month = request.nextUrl.searchParams.get('month') ?? format(new Date(), 'yyyy-MM')
    const startDate = `${month}-01`
    const endDate = `${month}-31`

    const [{ data: budgets }, { data: transactions }] = await Promise.all([
      db.from('budgets').select('*').eq('month', month),
      db.from('transactions').select('amount, category').gte('date', startDate).lte('date', endDate).lt('amount', 0),
    ])

    const spentByCategory: Record<string, number> = {}
    for (const t of transactions ?? []) {
      spentByCategory[t.category] = (spentByCategory[t.category] ?? 0) + Math.abs(t.amount)
    }

    return NextResponse.json({ budgets: budgets ?? [], spentByCategory, month })
  } catch {
    return NextResponse.json({ budgets: [], spentByCategory: {}, month: '' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const db = createServerClient()
    const { category, monthly_limit, month } = await request.json() as {
      category: Category; monthly_limit: number; month: string
    }
    const { error } = await db.from('budgets').upsert({ category, monthly_limit, month }, { onConflict: 'category,month' })
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ ok: true })
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 })
  }
}