export const CATEGORIES = [
  'Food',
  'Transport',
  'Housing',
  'Utilities',
  'Health',
  'Entertainment',
  'Shopping',
  'Travel',
  'Savings',
  'Income',
  'Other',
] as const

export type Category = (typeof CATEGORIES)[number]

export interface Investment {
  id: string
  ticker: string
  name?: string
  shares: number
  avg_buy_price: number
  current_price?: number
  created_at?: string
}

export interface Transaction {
  id: string
  account_id?: string | null
  amount: number
  currency: string
  description: string
  merchant: string
  category: Category
  date: string
  source: 'manual' | 'gocardless'
  created_at?: string
}
