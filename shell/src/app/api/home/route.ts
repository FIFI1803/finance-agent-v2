import { NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'
import { computeStats } from '@/lib/home-stats'

export async function GET() {
  try {
    const db = createServerClient()
    const today = new Date().toISOString().split('T')[0]

    const monday = new Date()
    monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7))
    const weekStart = monday.toISOString().split('T')[0]

    const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1)
      .toISOString()
      .split('T')[0]

    const [
      { data: briefing },
      { data: weeklyPlan },
      { data: calendarEvents },
      { data: tasks },
      { data: habitLogs },
      { data: healthMetrics },
      { data: transactions },
    ] = await Promise.all([
      db.from('briefings')
        .select('date, content, generated_at')
        .eq('date', today)
        .maybeSingle(),
      db.from('weekly_plans')
        .select('week_start, content, priorities')
        .gte('week_start', weekStart)
        .order('week_start', { ascending: false })
        .limit(1)
        .maybeSingle(),
      db.from('calendar_events')
        .select('title, start_at, end_at, all_day')
        .gte('start_at', `${today}T00:00:00`)
        .lte('start_at', `${today}T23:59:59`)
        .order('start_at'),
      db.from('tasks')
        .select('id, title, due_at, done')
        .eq('done', false)
        .lte('due_at', today)
        .order('due_at'),
      db.from('habit_logs')
        .select('habit_id, completed')
        .eq('date', today),
      db.from('health_metrics')
        .select('type, value, unit')
        .eq('date', today)
        .eq('type', 'sleep'),
      db.from('transactions')
        .select('amount')
        .gte('date', monthStart),
    ])

    const stats = computeStats({
      tasks: tasks ?? [],
      habitLogs: habitLogs ?? [],
      healthMetrics: (healthMetrics ?? []) as { type: string; value: number; unit: string }[],
      transactions: (transactions ?? []) as { amount: number }[],
      today,
    })

    return NextResponse.json({
      briefing,
      weeklyPlan,
      calendarEvents: calendarEvents ?? [],
      stats,
    })
  } catch {
    return NextResponse.json({ error: 'Failed to load home data' }, { status: 500 })
  }
}