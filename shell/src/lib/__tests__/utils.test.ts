import { describe, it, expect } from 'vitest'
import { format } from '../utils'

describe('format.date', () => {
  it('formats ISO date string to human-readable', () => {
    const result = format.date('2026-05-04')
    expect(result).toMatch(/4 May 2026/)
  })
})

describe('format.currency', () => {
  it('formats EUR by default', () => {
    const result = format.currency(1234.56)
    expect(result).toContain('1,234.56')
  })

  it('formats GBP when specified', () => {
    const result = format.currency(100, 'GBP')
    expect(result).toContain('£')
  })

  it('handles negative amounts', () => {
    const result = format.currency(-50)
    expect(result).toContain('50')
  })
})