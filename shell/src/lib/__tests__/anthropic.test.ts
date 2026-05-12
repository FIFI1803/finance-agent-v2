import { describe, it, expect, vi } from 'vitest'
vi.mock('@anthropic-ai/sdk', () => ({
  default: vi.fn().mockImplementation(() => ({
    messages: {
      create: vi.fn().mockResolvedValue({
        content: [{ type: 'text', text: '[{"description": "TEST", "category": "Food"}]' }],
      }),
    },
  })),
}))

import { buildCategorizationPrompt } from '../anthropic'

describe('buildCategorizationPrompt', () => {
  it('includes transaction descriptions', () => {
    const prompt = buildCategorizationPrompt([
      { description: 'TESCO IRELAND', amount: -42.5 },
      { description: 'SPOTIFY', amount: -9.99 },
    ])
    expect(prompt).toContain('TESCO IRELAND')
    expect(prompt).toContain('SPOTIFY')
  })
  it('asks for JSON response', () => {
    const prompt = buildCategorizationPrompt([{ description: 'TEST', amount: -1 }])
    expect(prompt.toLowerCase()).toContain('json')
  })
})