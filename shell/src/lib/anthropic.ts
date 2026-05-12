import Anthropic from '@anthropic-ai/sdk'
import type { Category } from './types'
import { CATEGORIES } from './types'

export function buildCategorizationPrompt(
  transactions: { description: string; amount: number }[]
): string {
  const list = transactions.map((t, i) => `${i + 1}. "${t.description}" (${t.amount})`).join('\n')
  return `Categorize each transaction into one of: ${CATEGORIES.join(', ')}.
Also extract a clean merchant name.
Return a JSON array with objects: { "category": string, "merchant": string }.
Transactions:
${list}
Return only the JSON array, no extra text.`
}

export function buildFinancialContext({
  accounts,
  transactions,
  budgets,
  savings_goals,
  investments,
}: {
  accounts: { name: string; balance: number }[]
  transactions: { amount: number; category: string; date: string; merchant: string | null }[]
  budgets: { category: string; monthly_limit: number; spent: number }[]
  savings_goals: { name: string; target_amount: number; current_amount: number }[]
  investments: { ticker: string; shares: number; avg_buy_price: number }[]
}): string {
  const totalBalance = accounts.reduce((s, a) => s + (a.balance ?? 0), 0)
  const recentSpend = transactions
    .filter(t => t.amount < 0)
    .reduce((s, t) => s + Math.abs(t.amount), 0)

  return `You are a personal finance advisor with access to real financial data.

ACCOUNTS (${accounts.length}): Total balance €${totalBalance.toFixed(2)}
${accounts.map(a => `- ${a.name}: €${a.balance}`).join('\n')}

RECENT TRANSACTIONS (last 100):
${transactions.slice(0, 20).map(t => `- ${t.date} ${t.merchant ?? t.category}: €${t.amount}`).join('\n')}
Total recent spend: €${recentSpend.toFixed(2)}

BUDGETS:
${budgets.map(b => `- ${b.category}: €${b.spent ?? 0} / €${b.monthly_limit}`).join('\n')}

SAVINGS GOALS:
${savings_goals.map(g => `- ${g.name}: €${g.current_amount} / €${g.target_amount}`).join('\n')}

INVESTMENTS:
${investments.map(i => `- ${i.ticker}: ${i.shares} shares @ avg €${i.avg_buy_price}`).join('\n')}

Be direct, specific, and actionable. Reference the actual numbers.`
}

export async function categorizeTransactions(
  transactions: { description: string; amount: number }[]
): Promise<{ category: Category; merchant: string }[]> {
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  const prompt = buildCategorizationPrompt(transactions)

  const res = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 1024,
    messages: [{ role: 'user', content: prompt }],
  })

  const text = res.content[0].type === 'text' ? res.content[0].text.trim() : '[]'
  const parsed = JSON.parse(text) as { category: string; merchant: string }[]

  return parsed.map((item, i) => ({
    category: (CATEGORIES.includes(item.category as Category) ? item.category : 'Other') as Category,
    merchant: item.merchant ?? transactions[i]?.description ?? '',
  }))
}
