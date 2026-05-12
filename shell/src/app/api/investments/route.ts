import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'

async function fetchPrice(ticker: string): Promise<number | null> {
  try {
    const res = await fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${ticker}?interval=1d&range=1d`,
      { next: { revalidate: 3600 } }
    )
    const data = await res.json()
    return data.chart?.result?.[0]?.meta?.regularMarketPrice ?? null
  } catch {
    return null
  }
}

export async function GET() {
  const db = createServerClient()
  const { data } = await db.from('investments').select('*')
  
  const withPrices = await Promise.all((data ?? []).map(async (inv) => ({
    ...inv,
    current_price: await fetchPrice(inv.ticker),
  })))
  
  return NextResponse.json(withPrices)
}

export async function POST(request: NextRequest) {
  const db = createServerClient()
  const body = await request.json()
  const { data } = await db.from('investments').insert(body).select().single()
  return NextResponse.json(data)
}

export async function PATCH(request: NextRequest) {
  const db = createServerClient()
  const { id, ...updates } = await request.json()
  await db.from('investments').update(updates).eq('id', id)
  return NextResponse.json({ ok: true })
}

export async function DELETE(request: NextRequest) {
  const db = createServerClient()
  const { id } = await request.json()
  await db.from('investments').delete().eq('id', id)
  return NextResponse.json({ ok: true })
}