import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const db = createServerClient()
    const { data } = await db.from('accounts').select('id, name, iban, balance, currency, source, synced_at').order('name')
    return NextResponse.json(data ?? [])
  } catch {
    return NextResponse.json([])
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const db = createServerClient()
    const { id } = await request.json()
    // Also delete associated transactions
    await db.from('transactions').delete().eq('account_id', id)
    const { error } = await db.from('accounts').delete().eq('id', id)
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ ok: true })
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 })
  }
}