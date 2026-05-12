import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'

const PAGES = [
  { title: 'Overview', href: '/finance', category: 'Finance' },
  { title: 'Transactions', href: '/finance/transactions', category: 'Finance' },
  { title: 'Budget', href: '/finance/budget', category: 'Finance' },
  { title: 'Savings Goals', href: '/finance/savings', category: 'Finance' },
  { title: 'Investments', href: '/finance/investments', category: 'Finance' },
  { title: 'AI Advisor', href: '/finance/advisor', category: 'Finance' },
  { title: 'Import CSV', href: '/finance/import', category: 'Finance' },
  { title: 'Export Data', href: '/finance/export', category: 'Finance' },
  { title: 'Settings', href: '/finance/settings', category: 'Finance' },
  { title: 'Tasks', href: '/tasks', category: 'App' },
  { title: 'Calendar', href: '/calendar', category: 'App' },
  { title: 'Notes', href: '/notes', category: 'App' },
  { title: 'Projects', href: '/projects', category: 'App' },
  { title: 'Health', href: '/health', category: 'App' },
]

export async function GET(request: NextRequest) {
  try {
    const q = request.nextUrl.searchParams.get('q')?.toLowerCase().trim() ?? ''
    if (!q || q.length < 2) return NextResponse.json({ pages: [], transactions: [] })

    const pages = PAGES.filter(p =>
      p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
    )

    const db = createServerClient()
    const { data: transactions } = await db
      .from('transactions')
      .select('id, description, merchant, amount, date, currency, category')
      .or(`description.ilike.%${q}%,merchant.ilike.%${q}%`)
      .order('date', { ascending: false })
      .limit(6)

    return NextResponse.json({ pages, transactions: transactions ?? [] })
  } catch {
    return NextResponse.json({ pages: [], transactions: [] })
  }
}