import { describe, it, expect } from 'vitest'
import { CATEGORIES } from '../types'

describe('CATEGORIES', () => {
  it('contains required categories', () => {
    expect(CATEGORIES).toContain('Food')
    expect(CATEGORIES).toContain('Income')
    expect(CATEGORIES).toContain('Other')
  })
  it('has 11 categories', () => {
    expect(CATEGORIES).toHaveLength(11)
  })
})