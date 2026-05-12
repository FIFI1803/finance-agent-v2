import { describe, it, expect } from 'vitest'
import { computeStats } from '../home-stats'

describe('computeStats', () => {
  const today = '2026-05-04'

  it('counts tasks due today separately from overdue', () => {
    const tasks = [
      { due_at: today, done: false },
      { due_at: '2026-05-01', done: false },
      { due_at: today, done: true },
    ]
    const result = computeStats({ tasks, habitLogs: [], healthMetrics: [], transactions: [], today })
    expect(result.dueToday).toBe(1)
    expect(result.overdue).toBe(1)
  })

  it('counts habit completion', () => {
    const habitLogs = [{ completed: true }, { completed: false }, { completed: true }]
    const result = computeStats({ tasks: [], habitLogs, healthMetrics: [], transactions: [], today })
    expect(result.habitsCompleted).toBe(2)
    expect(result.habitsTotal).toBe(3)
  })

  it('formats sleep value in minutes to h m string', () => {
    const healthMetrics = [{ type: 'sleep', value: 440, unit: 'minutes' }]
    const result = computeStats({ tasks: [], habitLogs: [], healthMetrics, transactions: [], today })
    expect(result.sleepHours).toBe('7h 20m')
  })

  it('returns null for sleep when no sleep metric', () => {
    const result = computeStats({ tasks: [], habitLogs: [], healthMetrics: [], transactions: [], today })
    expect(result.sleepHours).toBeNull()
  })

  it('sums transaction amounts for net', () => {
    const transactions = [{ amount: 1000 }, { amount: -420.50 }, { amount: -200 }]
    const result = computeStats({ tasks: [], habitLogs: [], healthMetrics: [], transactions, today })
    expect(result.netThisMonth).toBeCloseTo(379.5)
  })
})