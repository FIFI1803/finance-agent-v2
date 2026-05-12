import { describe, it, expect } from 'vitest'

function calcPnL(shares: number, avgBuy: number, currentPrice: number) {
  const costBasis = shares * avgBuy
  const marketValue = shares * currentPrice
  return { pnl: marketValue - costBasis, pct: ((marketValue - costBasis) / costBasis) * 100 }
}

describe('calcPnL', () => {
  it('calculates profit correctly', () => {
    const r = calcPnL(10, 100, 150)
    expect(r.pnl).toBe(500)
    expect(r.pct).toBe(50)
  })
  it('calculates loss correctly', () => {
    const r = calcPnL(10, 100, 80)
    expect(r.pnl).toBe(-200)
    expect(r.pct).toBeCloseTo(-20)
  })
})