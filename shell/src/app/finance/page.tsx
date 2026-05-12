'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { TrendingUp, MessageSquare, ArrowRight, Download } from 'lucide-react'
import { GoalCard } from '@/components/savings/goal-card'
import { BudgetRow } from '@/components/budget/budget-row'
import { FinanceCharts } from '@/app/finance/charts-wrapper'
import { format } from '@/lib/utils'
import type { Category } from '@/lib/types'

interface Account {
  id: string; name: string; balance: number; currency: string; iban: string; synced_at: string | null
}
interface Transaction {
  id: string; merchant: string | null; description: string | null; amount: number; date: string; category: string
}
interface SavingsGoal {
  id: string; name: string; target_amount: number; current_amount: number
}
interface Budget {
  category: Category; monthly_limit: number
}

function AccountCard({ account }: { account: Account }) {
  return (
    <div className="rounded-xl border border-zinc-800/50 bg-zinc-900/30 p-4">
      <div className="text-xs text-zinc-500 mb-1">{account.name}</div>
      <div className="text-xl font-bold text-white font-mono">
        {format.currency(account.balance, account.currency)}
      </div>
      {account.iban && <div className="text-xs text-zinc-600 mt-1 font-mono">{account.iban}</div>}
      {account.synced_at && (
        <div className="text-xs text-zinc-700 mt-2">
          Synced {new Date(account.synced_at).toLocaleDateString('en-IE')}
        </div>
      )}
    </div>
  )
}

export default function FinancePage() {
  const [accounts, setAccounts] = useState<Account[]>([])
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [goals, setGoals] = useState<SavingsGoal[]>([])
  const [budgetData, setBudgetData] = useState<{ budgets: Budget[]; spentByCategory: Record<string, number>; month: string } | null>(null)

  const currentMonth = new Date().toISOString().slice(0, 7)

  function loadBudgets() {
    fetch(`/api/budget?month=${currentMonth}`).then(r => r.json()).then(setBudgetData)
  }

  useEffect(() => {
    fetch('/api/accounts').then(r => r.json()).then(setAccounts)
    fetch('/api/transactions?limit=10').then(r => r.json()).then(setTransactions)
    fetch('/api/savings').then(r => r.json()).then(setGoals)
    loadBudgets()
  }, [])

  const totalBalance = accounts.reduce((s, a) => s + (a.balance ?? 0), 0)

  return (
    <div className="max-w-5xl mx-auto space-y-6">

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Finance</h1>
          <p className="text-zinc-500 text-sm mt-0.5">
            {accounts.length > 0
              ? `Total balance: ${format.currency(totalBalance)} across ${accounts.length} account${accounts.length > 1 ? 's' : ''}`
              : 'Connect your bank to get started'}
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/finance/advisor"
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 text-sm hover:bg-indigo-600/30 transition-colors"
          >
            <MessageSquare size={14} />
            AI Advisor
          </Link>
          <Link
            href="/finance/investments"
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-zinc-800/50 border border-zinc-700/50 text-zinc-400 text-sm hover:bg-zinc-800 transition-colors"
          >
            <TrendingUp size={14} />
            Investments
          </Link>
        </div>
      </div>

      {/* Accounts */}
      {accounts.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {accounts.map(a => <AccountCard key={a.id} account={a} />)}
        </div>
      )}

      {accounts.length === 0 && (
        <div className="rounded-xl border border-zinc-800/50 bg-zinc-900/30 p-6 text-center">
          <p className="text-zinc-500 text-sm mb-3">No accounts connected yet.</p>
          <Link
            href="/connect"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm hover:bg-indigo-500 transition-colors"
          >
            Connect bank via GoCardless
          </Link>
        </div>
      )}

      {/* Charts */}
      <FinanceCharts />

      {/* Budget + Savings two-col */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

        {/* Budget */}
        <div className="rounded-xl border border-zinc-800/50 bg-zinc-900/30 p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Budget — {currentMonth}</div>
          </div>
          {!budgetData || budgetData.budgets.length === 0 ? (
            <div className="text-zinc-600 text-sm">No budgets set. Add limits per category.</div>
          ) : (
            budgetData.budgets.map(b => (
              <BudgetRow
                key={b.category}
                category={b.category}
                limit={b.monthly_limit}
                spent={budgetData.spentByCategory[b.category] ?? 0}
                month={currentMonth}
                onUpdate={loadBudgets}
              />
            ))
          )}
        </div>

        {/* Savings goals */}
        <div className="rounded-xl border border-zinc-800/50 bg-zinc-900/30 p-5">
          <div className="text-xs font-medium text-zinc-400 uppercase tracking-wider mb-4">Savings Goals</div>
          {goals.length === 0 ? (
            <div className="text-zinc-600 text-sm">No savings goals yet.</div>
          ) : (
            <div className="space-y-3">
              {goals.map(g => <GoalCard key={g.id} goal={g} />)}
            </div>
          )}
        </div>
      </div>

      {/* Recent transactions */}
      <div className="rounded-xl border border-zinc-800/50 bg-zinc-900/30 p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Recent Transactions</div>
          <Link
            href="/finance/transactions"
            className="text-xs text-zinc-500 hover:text-zinc-300 flex items-center gap-1 transition-colors"
          >
            View all <ArrowRight size={12} />
          </Link>
        </div>
        {transactions.length === 0 ? (
          <div className="text-zinc-600 text-sm">No transactions yet. Import a CSV or sync your bank.</div>
        ) : (
          transactions.slice(0, 8).map(t => (
            <div key={t.id} className="flex items-center justify-between py-2.5 border-b border-zinc-800/50 last:border-0">
              <div>
                <div className="text-sm text-zinc-200">{t.merchant || t.description || '—'}</div>
                <div className="text-xs text-zinc-600">{t.date} · {t.category}</div>
              </div>
              <span className={`font-mono text-sm ${t.amount >= 0 ? 'text-emerald-400' : 'text-zinc-400'}`}>
                {t.amount >= 0 ? '+' : ''}{format.currency(t.amount)}
              </span>
            </div>
          ))
        )}
      </div>

      {/* Quick actions */}
      <div className="flex gap-3">
        <Link
          href="/finance/import"
          className="flex items-center gap-2 px-4 py-2 rounded-lg border border-zinc-800 bg-zinc-900/50 text-zinc-400 text-sm hover:bg-zinc-800 transition-colors"
        >
          <Download size={14} />
          Import CSV
        </Link>
        <Link
          href="/connect"
          className="flex items-center gap-2 px-4 py-2 rounded-lg border border-zinc-800 bg-zinc-900/50 text-zinc-400 text-sm hover:bg-zinc-800 transition-colors"
        >
          Connect bank
        </Link>
      </div>

    </div>
  )
}
