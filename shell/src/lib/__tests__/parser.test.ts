import { describe, it, expect } from 'vitest'
import { parseCSVTransactions } from '../parser'

describe('parseCSVTransactions', () => {
  it('parses date, description, amount columns', () => {
    const csv = `Date,Description,Amount
2024-01-15,LIDL,-25.50
2024-01-16,SALARY,,2500.00`
    const result = parseCSVTransactions(csv)
    expect(result).toHaveLength(2)
    expect(result[0].amount).toBe(-25.50)
    expect(result[0].description).toBe('LIDL')
    expect(result[1].amount).toBe(2500.00)
  })
  it('handles debit/credit as signed amount column', () => {
    const csv = `Date,Description,Amount
2024-01-15,TESCO,-30.00
2024-01-16,WAGES,1800.00`
    const result = parseCSVTransactions(csv)
    expect(result[0].amount).toBe(-30)
    expect(result[1].amount).toBe(1800)
  })
})