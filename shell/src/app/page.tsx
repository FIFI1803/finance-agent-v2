'use client'
import { useEffect, useState } from 'react'
import { AmbientSidebar } from '@/components/ambient-sidebar'
import { format } from '@/lib/utils'

interface HomeData {
  briefing: { date: string; content: string; generated_at: string } | null
  weeklyPlan: { week_start: string; content: string; priorities: string[] } | null
  calendarEvents: { title: string; start_at: string; end_at: string | null; all_day: boolean }[]
  stats: {
    dueToday: number
    overdue: number
    habitsCompleted: number
    habitsTotal: number
    sleepHours: string | null
    netThisMonth: number
  }
}

function StatCard({
  label,
  value,
  sub,
  color,
}: {
  label: string
  value: string
  sub?: string
  color: string
}) {
  return (
    <div className={`rounded-xl border p-4 ${color}`}>
      <div className="text-xs text-zinc-400 mb-1">{label}</div>
      <div className="text-xl font-bold text-white">{value}</div>
      {sub && <div className="text-xs text-zinc-500 mt-0.5">{sub}</div>}
    </div>
  )
}

export default function HomePage() {
  const [data, setData] = useState<HomeData | null>(null)

  useEffect(() => {
    fetch('/api/home').then(r => r.json()).then(setData)
  }, [])

  const stats = data?.stats
  const calendarEvents = data?.calendarEvents ?? []

  return (
    <div className="flex h-screen overflow-hidden">
      <AmbientSidebar currentApp="mission" />
      <main className="flex-1 overflow-y-auto bg-[#0c0c0f] p-8">
        <div className="max-w-4xl mx-auto space-y-6">

          {/* Daily Briefing */}
          <div className="rounded-xl border border-violet-500/20 bg-violet-500/5 p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="text-xs font-medium text-violet-400 uppercase tracking-wider">
                🌅 Today's Briefing
              </div>
              {data?.briefing && (
                <span className="text-xs text-zinc-500 font-mono">
                  Generated {new Date(data.briefing.generated_at).toLocaleTimeString('en-IE', { hour: '2-digit', minute: '2-digit' })}
                </span>
              )}
            </div>
            {data === null && (
              <div className="text-zinc-600 text-sm">Loading…</div>
            )}
            {data !== null && !data.briefing && (
              <div className="text-zinc-600 text-sm">
                No briefing yet. The n8n automation runs at 7:00 AM.
              </div>
            )}
            {data?.briefing && (
              <div className="text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap">
                {data.briefing.content}
              </div>
            )}
          </div>

          {/* Snapshot Stats */}
          <div className="grid grid-cols-4 gap-3">
            <StatCard
              label="💰 Net this month"
              value={stats ? format.currency(stats.netThisMonth) : '—'}
              sub={stats && stats.netThisMonth >= 0 ? 'positive' : 'negative'}
              color="border-emerald-500/20 bg-emerald-500/5"
            />
            <StatCard
              label="🔥 Habits today"
              value={stats ? `${stats.habitsCompleted} / ${stats.habitsTotal}` : '—'}
              sub={stats && stats.habitsTotal > 0 ? `${stats.habitsTotal - stats.habitsCompleted} remaining` : undefined}
              color="border-orange-500/20 bg-orange-500/5"
            />
            <StatCard
              label="✅ Tasks due"
              value={stats ? String(stats.dueToday + stats.overdue) : '—'}
              sub={stats && stats.overdue > 0 ? `${stats.overdue} overdue` : undefined}
              color="border-amber-500/20 bg-amber-500/5"
            />
            <StatCard
              label="❤️ Sleep last night"
              value={stats?.sleepHours ?? '—'}
              color="border-rose-500/20 bg-rose-500/5"
            />
          </div>

          {/* Weekly Plan */}
          <details className="rounded-xl border border-zinc-800/50 bg-zinc-900/30 p-5">
            <summary className="flex items-center justify-between cursor-pointer select-none">
              <div className="text-xs font-medium text-zinc-400 uppercase tracking-wider">
                📅 This Week's Plan
              </div>
              {data?.weeklyPlan && (
                <span className="text-xs text-zinc-600 font-mono">
                  Week of {format.date(data.weeklyPlan.week_start)}
                </span>
              )}
            </summary>
            <div className="mt-4">
              {data === null && <div className="text-zinc-600 text-sm">Loading…</div>}
              {data !== null && !data.weeklyPlan && (
                <div className="text-zinc-600 text-sm">
                  No plan yet. The n8n automation runs every Sunday at 9:00 AM.
                </div>
              )}
              {data?.weeklyPlan && (
                <div className="text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap">
                  {data.weeklyPlan.content}
                </div>
              )}
            </div>
          </details>

          {/* Today's Calendar */}
          <div className="rounded-xl border border-zinc-800/50 bg-zinc-900/30 p-5">
            <div className="text-xs font-medium text-zinc-400 uppercase tracking-wider mb-4">
              📆 Today's Schedule
            </div>
            {data === null && <div className="text-zinc-600 text-sm">Loading…</div>}
            {data !== null && calendarEvents.length === 0 && (
              <div className="text-zinc-600 text-sm">No events today.</div>
            )}
            {calendarEvents.map((event, i) => (
              <div key={i} className="flex items-center gap-4 py-2 border-b border-zinc-800/50 last:border-0">
                <span className="font-mono text-xs text-zinc-500 w-12 shrink-0">
                  {event.all_day
                    ? 'All day'
                    : new Date(event.start_at).toLocaleTimeString('en-IE', { hour: '2-digit', minute: '2-digit' })}
                </span>
                <span className="text-sm text-zinc-300">{event.title}</span>
              </div>
            ))}
          </div>

        </div>
      </main>
    </div>
  )
}