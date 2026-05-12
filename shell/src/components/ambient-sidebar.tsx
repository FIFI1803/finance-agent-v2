'use client'
import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Rocket, Wallet, Activity, CheckSquare, Calendar, FileText,
  GitBranch, TrendingUp, Search, MessageSquare, Zap, X,
  Cloud, CloudRain, CloudLightning, CloudSnow, Wind, Sun,
  Plus, Briefcase, BookOpen, Flame, Users, Video,
} from 'lucide-react'
import { cn } from '@/lib/utils'

type NavItem = {
  id: string
  name: string
  href: string
  icon: React.ElementType
  color: string
}

const NAV_ITEMS: NavItem[] = [
  { id: 'mission',  name: 'Mission Control', href: '/',                    icon: Rocket,       color: 'from-indigo-500 to-violet-500'  },
  { id: 'finance',  name: 'Finance',         href: '/finance',             icon: Wallet,       color: 'from-emerald-500 to-teal-500'   },
  { id: 'health',   name: 'Health',          href: '/health',              icon: Activity,     color: 'from-red-500 to-rose-500'       },
  { id: 'tasks',    name: 'Tasks',           href: '/tasks',               icon: CheckSquare,  color: 'from-amber-500 to-orange-500'   },
  { id: 'projects', name: 'Projects',        href: '/projects',            icon: GitBranch,    color: 'from-rose-500 to-pink-500'      },
  { id: 'career',   name: 'Career',          href: '/career',              icon: Briefcase,    color: 'from-amber-500 to-yellow-500'   },
  { id: 'learning', name: 'Learning',        href: '/learning',            icon: BookOpen,     color: 'from-violet-500 to-purple-500'  },
  { id: 'habits',   name: 'Habits',          href: '/habits',              icon: Flame,        color: 'from-orange-500 to-red-500'     },
  { id: 'social',   name: 'Social',          href: '/social',              icon: Users,        color: 'from-pink-500 to-rose-500'      },
  { id: 'content',  name: 'Content',         href: '/content',             icon: Video,        color: 'from-sky-500 to-blue-500'       },
  { id: 'calendar', name: 'Calendar',        href: '/calendar',            icon: Calendar,     color: 'from-blue-500 to-cyan-500'      },
  { id: 'notes',    name: 'Notes',           href: '/notes',               icon: FileText,     color: 'from-slate-500 to-zinc-500'     },
  { id: 'invest',   name: 'Investments',     href: '/finance/investments', icon: TrendingUp,   color: 'from-green-500 to-emerald-500'  },
]

const QUICK_ACTIONS = [
  { id: 'new-transaction', label: 'Import',  icon: Plus          },
  { id: 'ai-chat',         label: 'AI Chat', icon: MessageSquare },
  { id: 'quick-task',      label: 'Tasks',   icon: CheckSquare   },
  { id: 'sync',            label: 'Sync',    icon: Zap           },
]

function Clock() {
  const [time, setTime] = useState({ h: '00', m: '00', s: '00', period: 'AM' })
  const [date, setDate] = useState('')

  useEffect(() => {
    const tick = () => {
      const now = new Date()
      const h24 = now.getHours()
      const period = h24 >= 12 ? 'PM' : 'AM'
      const h = h24 % 12 || 12
      setTime({
        h: String(h).padStart(2, '0'),
        m: String(now.getMinutes()).padStart(2, '0'),
        s: String(now.getSeconds()).padStart(2, '0'),
        period,
      })
      setDate(now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }))
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="text-center">
      <div className="font-mono text-2xl font-bold tracking-wider text-white tabular-nums">
        {time.h}:{time.m}:{time.s}
        <span className="ml-1 text-sm font-normal text-zinc-500">{time.period}</span>
      </div>
      <div className="text-xs text-zinc-500 mt-1">{date}</div>
    </div>
  )
}

type WeatherData = { temp: number | null; condition: string; city: string }

function Weather() {
  const [data, setData] = useState<WeatherData | null>(null)

  useEffect(() => {
    fetch('/api/weather')
      .then(r => r.json())
      .then(setData)
      .catch(() => setData({ temp: null, condition: 'Unknown', city: '' }))
  }, [])

  const Icon = (() => {
    if (!data) return Cloud
    const c = data.condition.toLowerCase()
    if (c.includes('rain') || c.includes('drizzle')) return CloudRain
    if (c.includes('thunder') || c.includes('storm')) return CloudLightning
    if (c.includes('snow')) return CloudSnow
    if (c.includes('wind') || c.includes('fog')) return Wind
    if (c.includes('cloud') || c.includes('overcast')) return Cloud
    return Sun
  })()

  return (
    <div className="flex items-center gap-3 p-3 rounded-xl bg-zinc-900/50 border border-zinc-800/50">
      <div className="p-2 rounded-lg bg-indigo-500/20">
        <Icon className="w-5 h-5 text-indigo-400" />
      </div>
      <div>
        {data?.temp != null ? (
          <>
            <div className="text-lg font-semibold text-white">{data.temp}°C</div>
            <div className="text-xs text-zinc-500">{data.city} · {data.condition}</div>
          </>
        ) : (
          <div className="text-sm text-zinc-600">Loading weather…</div>
        )}
      </div>
    </div>
  )
}

type SearchResults = {
  pages: { href: string; title: string; category: string }[]
  transactions: { id: string; merchant: string | null; description: string | null; date: string; category: string; amount: number }[]
}

function SearchModal() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResults | null>(null)
  const [searching, setSearching] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  function navigate(href: string) {
    router.push(href)
    setOpen(false)
  }

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); setOpen(true) }
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [])

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50)
    else { setQuery(''); setResults(null) }
  }, [open])

  useEffect(() => {
    if (!query || query.length < 2) { setResults(null); return }
    setSearching(true)
    const id = setTimeout(async () => {
      const r = await fetch(`/api/search?q=${encodeURIComponent(query)}`)
      setResults(await r.json())
      setSearching(false)
    }, 200)
    return () => clearTimeout(id)
  }, [query])

  const hasResults = results && (results.pages.length > 0 || results.transactions.length > 0)

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="w-full flex items-center gap-2 p-2.5 rounded-xl bg-zinc-900/50 border border-zinc-800/50 hover:border-zinc-700 transition-all text-left"
      >
        <Search className="w-4 h-4 text-zinc-500" />
        <span className="text-sm text-zinc-500">Search…</span>
        <kbd className="ml-auto text-xs text-zinc-600 bg-zinc-800 px-1.5 py-0.5 rounded">⌘K</kbd>
      </button>

      {open && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-start justify-center pt-20"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-xl bg-[#111114] border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-4 py-3 border-b border-zinc-800">
              <Search className="w-4 h-4 text-zinc-500 shrink-0" />
              <input
                ref={inputRef}
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search pages and transactions…"
                className="flex-1 bg-transparent text-white text-sm outline-none placeholder-zinc-600"
              />
              {query && (
                <button onClick={() => setQuery('')}>
                  <X className="w-4 h-4 text-zinc-600 hover:text-zinc-400" />
                </button>
              )}
              <kbd className="text-xs text-zinc-700 border border-zinc-800 px-1.5 py-0.5 rounded">esc</kbd>
            </div>

            <div className="max-h-96 overflow-y-auto">
              {searching && <div className="px-4 py-6 text-center text-zinc-600 text-sm">Searching…</div>}
              {!searching && query.length >= 2 && !hasResults && (
                <div className="px-4 py-6 text-center text-zinc-600 text-sm">No results for "{query}"</div>
              )}
              {!searching && !query && (
                <div className="px-4 py-3">
                  <div className="text-xs text-zinc-600 mb-2">Navigation</div>
                  {NAV_ITEMS.slice(1).map(item => (
                    <button
                      key={item.href}
                      onClick={() => navigate(item.href)}
                      className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-zinc-800/50 transition-colors text-left"
                    >
                      <div className={`p-1 rounded-md bg-gradient-to-br ${item.color}`}>
                        <item.icon size={12} className="text-white" />
                      </div>
                      <span className="text-sm text-zinc-300">{item.name}</span>
                    </button>
                  ))}
                </div>
              )}
              {!searching && hasResults && (
                <div className="p-2">
                  {results!.pages.length > 0 && (
                    <div className="mb-2">
                      <div className="text-xs text-zinc-600 px-2 py-1">Pages</div>
                      {results!.pages.map(p => (
                        <button
                          key={p.href}
                          onClick={() => navigate(p.href)}
                          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-zinc-800/50 transition-colors text-left"
                        >
                          <span className="text-sm text-white">{p.title}</span>
                          <span className="text-xs text-zinc-600 ml-auto">{p.category}</span>
                        </button>
                      ))}
                    </div>
                  )}
                  {results!.transactions.length > 0 && (
                    <div>
                      <div className="text-xs text-zinc-600 px-2 py-1">Transactions</div>
                      {results!.transactions.map(t => (
                        <button
                          key={t.id}
                          onClick={() => navigate('/finance/transactions')}
                          className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-zinc-800/50 transition-colors text-left"
                        >
                          <div>
                            <div className="text-sm text-white">{t.merchant || t.description || '—'}</div>
                            <div className="text-xs text-zinc-600">{t.date} · {t.category}</div>
                          </div>
                          <span className={cn('font-mono text-sm', t.amount >= 0 ? 'text-emerald-400' : 'text-zinc-400')}>
                            {t.amount >= 0 ? '+' : ''}€{Math.abs(t.amount).toFixed(2)}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}

function QuickActions() {
  const router = useRouter()
  const handlers: Record<string, () => void> = {
    'new-transaction': () => router.push('/finance/import'),
    'ai-chat':         () => router.push('/finance/advisor'),
    'quick-task':      () => router.push('/tasks'),
    'sync':            async () => { await fetch('/api/sync', { method: 'POST' }) },
  }

  return (
    <div>
      <div className="text-xs font-medium text-zinc-500 mb-2 px-1">QUICK ACTIONS</div>
      <div className="grid grid-cols-2 gap-2">
        {QUICK_ACTIONS.map(action => (
          <button
            key={action.id}
            onClick={handlers[action.id]}
            className="flex items-center gap-2 p-2.5 rounded-xl bg-zinc-900/50 border border-zinc-800/50 hover:border-zinc-700 transition-all text-left"
          >
            <action.icon className="w-4 h-4 text-indigo-400" />
            <span className="text-xs text-zinc-300">{action.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

function Nav({ currentApp }: { currentApp: string }) {
  return (
    <nav className="space-y-0.5">
      {NAV_ITEMS.map(({ id, name, href, icon: Icon, color }) => {
        const active = id === currentApp
        return (
          <Link
            key={id}
            href={href}
            className={cn(
              'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-all',
              active
                ? 'bg-gradient-to-r from-indigo-600/20 to-violet-600/20 text-white border border-indigo-500/30'
                : 'text-zinc-400 hover:bg-zinc-800/60 hover:text-white',
            )}
          >
            <div className={cn('p-1 rounded-md bg-gradient-to-br', color)}>
              <Icon size={12} className="text-white" />
            </div>
            {name}
          </Link>
        )
      })}
    </nav>
  )
}

export function AmbientSidebar({ currentApp = 'mission' }: { currentApp?: string }) {
  return (
    <aside className="flex h-screen w-[300px] flex-col border-r border-zinc-800/50 bg-[#0c0c0f] shrink-0">
      <div className="h-px w-full bg-gradient-to-r from-indigo-500 via-violet-500 to-transparent" />
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-4">
            <Rocket className="w-6 h-6 text-indigo-400" />
            <span className="text-lg font-bold text-white">Mission Control</span>
            <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          </div>
          <Clock />
        </div>
        <div className="h-px bg-zinc-800/50" />
        <Weather />
        <div className="h-px bg-zinc-800/50" />
        <SearchModal />
        <div className="h-px bg-zinc-800/50" />
        <QuickActions />
        <div className="h-px bg-zinc-800/50" />
        <Nav currentApp={currentApp} />
      </div>
      <div className="p-4 border-t border-zinc-800/50">
        <div className="flex items-center gap-3 p-3 rounded-xl bg-zinc-900/50 border border-zinc-800/50">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center">
            <span className="text-sm font-medium text-white">F</span>
          </div>
          <div className="flex-1">
            <div className="text-sm font-medium text-white">Filip</div>
            <div className="text-xs text-zinc-500">Admin</div>
          </div>
        </div>
      </div>
    </aside>
  )
}