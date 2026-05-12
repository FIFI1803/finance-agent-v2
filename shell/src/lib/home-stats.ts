export function computeStats({
  tasks,
  habitLogs,
  healthMetrics,
  transactions,
  today,
}: {
  tasks: { due_at: string | null; done: boolean }[]
  habitLogs: { completed: boolean }[]
  healthMetrics: { type: string; value: number; unit: string }[]
  transactions: { amount: number }[]
  today: string
}) {
  const dueToday = tasks.filter(t => !t.done && t.due_at === today).length
  const overdue = tasks.filter(t => !t.done && t.due_at !== null && t.due_at < today).length
  const habitsCompleted = habitLogs.filter(h => h.completed).length
  const habitsTotal = habitLogs.length
  const sleep = healthMetrics.find(m => m.type === 'sleep')
  const sleepHours = sleep
    ? `${Math.floor(sleep.value / 60)}h ${sleep.value % 60}m`
    : null
  const netThisMonth = transactions.reduce((sum, t) => sum + t.amount, 0)
  return { dueToday, overdue, habitsCompleted, habitsTotal, sleepHours, netThisMonth }
}