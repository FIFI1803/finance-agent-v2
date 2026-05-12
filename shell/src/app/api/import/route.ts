import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'
import { parseCSVTransactions } from '@/lib/parser'
import { categorizeTransactions } from '@/lib/anthropic'
import type { Category } from '@/lib/types'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    const accountId = formData.get('account_id') as string | null

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    const text = await file.text()
    const parsed = parseCSVTransactions(text)
    if (!parsed.length) return NextResponse.json({ inserted: 0 })

    let categorized: { category: Category; merchant: string }[] = []
    try {
      categorized = await categorizeTransactions(
        parsed.map(t => ({ description: t.description, amount: t.amount }))
      )
    } catch {
      // If AI fails, fall back to 'Other' category
      categorized = parsed.map(() => ({ category: 'Other' as Category, merchant: '' }))
    }

    const db = createServerClient()
    const rows = parsed.map((t, i) => ({
      ...(accountId ? { account_id: accountId } : {}),
      amount: t.amount,
      currency: 'EUR',
      description: t.description,
      merchant: categorized[i]?.merchant ?? '',
      category: (categorized[i]?.category ?? 'Other') as Category,
      date: t.date,
      source: 'manual' as const,
    }))

    const { data, error } = await db.from('transactions').upsert(rows).select()
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    return NextResponse.json({ inserted: data?.length ?? 0 })
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 })
  }
}