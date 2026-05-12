import { NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'
import { getTransactions, getAccountDetails, buildTransactionId } from '@/lib/gocardless'
import { categorizeTransactions } from '@/lib/anthropic'
import type { Transaction } from '@/lib/types'

type GoCardlessTransaction = {
  bookingDate?: string
  valueDate?: string
  transactionAmount?: { amount: string; currency: string }
  remittanceInformationUnstructured?: string
  creditorName?: string
}

export async function POST() {
  const db = createServerClient()

  const { data: accounts } = await db
    .from('accounts')
    .select('*')
    .eq('source', 'gocardless')

  if (!accounts?.length) return NextResponse.json({ synced: 0 })

  let totalSynced = 0

  for (const account of accounts) {
    const dateFrom = account.synced_at
      ? new Date(account.synced_at).toISOString().split('T')[0]
      : undefined

    const rawTxns = (await getTransactions(account.gocardless_account_id, dateFrom)) as GoCardlessTransaction[]
    if (!rawTxns.length) continue

    const ids = rawTxns.map((t) =>
      buildTransactionId(
        String(t.bookingDate ?? t.valueDate ?? ''),
        parseFloat(String(t.transactionAmount?.amount ?? 0)),
        String(t.remittanceInformationUnstructured ?? '')
      )
    )

    const toInsert = rawTxns.filter((_, i) => ids[i])

    const batches = []
    for (let i = 0; i < toInsert.length; i += 20) {
      batches.push(toInsert.slice(i, i + 20))
    }

    const allCategorized: { category: string; merchant: string }[] = []
    for (const batch of batches) {
      const categorized = await categorizeTransactions(
        batch.map((t) => ({
          description: String(t.remittanceInformationUnstructured ?? t.creditorName ?? ''),
          amount: parseFloat(String(t.transactionAmount?.amount ?? 0)),
        }))
      )
      allCategorized.push(...categorized)
    }

    const rows: Omit<Transaction, 'id'>[] = toInsert.map((t, i) => ({
      account_id: account.id,
      amount: parseFloat(String(t.transactionAmount?.amount ?? 0)),
      currency: String(t.transactionAmount?.currency ?? 'EUR'),
      description: String(t.remittanceInformationUnstructured ?? t.creditorName ?? ''),
      merchant: allCategorized[i]?.merchant ?? '',
      category: (allCategorized[i]?.category ?? 'Other') as Transaction['category'],
      date: String(t.bookingDate ?? t.valueDate ?? new Date().toISOString().split('T')[0]),
      source: 'gocardless' as const,
    }))

    await db.from('transactions').upsert(rows)

    const details = await getAccountDetails(account.gocardless_account_id)
    await db.from('accounts').update({
      balance: details.balance,
      synced_at: new Date().toISOString(),
    }).eq('id', account.id)

    totalSynced += rows.length
  }

  return NextResponse.json({ synced: totalSynced })
}