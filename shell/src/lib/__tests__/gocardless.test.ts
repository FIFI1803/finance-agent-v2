import { describe, it, expect } from 'vitest'
import { buildTransactionId } from '../gocardless'

describe('buildTransactionId', () => {
  it('creates stable id from date+amount+description', () => {
    const id = buildTransactionId('2024-01-15', -42.5, 'TESCO')
    expect(id).toBe('2024-01-15_-42.5_TESCO')
  })
  it('handles missing description', () => {
    const id = buildTransactionId('2024-01-15', -42.5, '')
    expect(id).toBe('2024-01-15_-42.5_')
  })
})