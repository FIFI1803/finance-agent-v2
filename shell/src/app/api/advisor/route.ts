import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'
import { buildFinancialContext } from '@/lib/anthropic'
import Anthropic from '@anthropic-ai/sdk'

export async function POST(request: NextRequest) {
  try {
    const { messages } = await request.json() as { messages: { role: 'user' | 'assistant'; content: string }[] }
    const db = createServerClient()

    const [{ data: accounts }, { data: transactions }, { data: budgets }, { data: savings }, { data: investments }] = await Promise.all([
      db.from('accounts').select('name, balance'),
      db.from('transactions').select('amount, category, date, merchant').order('date', { ascending: false }).limit(100),
      db.from('budgets').select('category, monthly_limit, spent'),
      db.from('savings_goals').select('name, target_amount, current_amount'),
      db.from('investments').select('ticker, shares, avg_buy_price'),
    ])

    const systemPrompt = buildFinancialContext({
      accounts: accounts ?? [],
      transactions: transactions ?? [],
      budgets: budgets ?? [],
      savings_goals: savings ?? [],
      investments: investments ?? [],
    })

    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
    const res = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      system: systemPrompt,
      messages: messages.map(m => ({ role: m.role, content: m.content })),
    })

    const text = res.content[0].type === 'text' ? res.content[0].text : ''
    return NextResponse.json({ message: text })
  } catch (e) {
    return NextResponse.json({ message: 'Sorry, I encountered an error. Please try again.' }, { status: 500 })
  }
}