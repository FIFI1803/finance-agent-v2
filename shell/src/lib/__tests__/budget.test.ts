import { describe, it, expect } from 'vitest'

function calcSpent(transactions: { amount: number; category: string }[], category: string) {
  return transactions
    .filter(t => t.category === category && t.amount < 0)
    .reduce((sum, t) => sum + Math.abs(t.amount), 0)
}

describe('calcSpent', () => {
  const txns = [
    { amount: -20, category: 'Food' },
    { amount: -15, category: 'Food' },
    { amount: -50, category: 'Transport' },
    { amount: 100, category: 'Income' },
  ]
  it('sums negative amounts for category', () => {
    expect(calcSpent(txns, 'Food')).toBe(35)
  })
  it('ignores income', () => {
    expect(calcSpent(txns, 'Income')).toBe(0)
  })
  it('returns 0 for missing category', () => {
    expect(calcSpent(txns, 'Travel')).toBe(0)
  })
})