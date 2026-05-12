import { NextRequest, NextResponse } from 'next/server'
import { getRequisition, getAccountDetails } from '@/lib/gocardless'
import { createServerClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  const ref = request.nextUrl.searchParams.get('ref')
  if (!ref) return NextResponse.redirect(new URL('/connect?error=no_ref', request.url))

  const requisition = await getRequisition(ref)
  const db = createServerClient()

  for (const accountId of requisition.accounts ?? []) {
    const details = await getAccountDetails(accountId)
    await db.from('accounts').upsert({
      id: accountId,
      name: details.name,
      iban: details.iban,
      balance: details.balance,
      currency: details.currency,
    }, { onConflict: 'id' })
  }

  return NextResponse.redirect(new URL('/accounts', request.url))
}