'use client'
import { useState } from 'react'
import type { Category } from '@/lib/types'

const COLORS: Record<Category, string> = {
  Food: 'bg-green-500',
  Transport: 'bg-blue-500',
  Housing: 'bg-purple-500',
  Entertainment: 'bg-pink-500',
  Utilities: 'bg-yellow-500',
  Health: 'bg-red-500',
  Shopping: 'bg-orange-500',
  Travel: 'bg-cyan-500',
  Savings: 'bg-indigo-500',
  Income: 'bg-emerald-500',
  Other: 'bg-gray-500',
}

export function BudgetRow({
  category,
  limit,
  spent,
  month,
  onUpdate,
}: {
  category: Category
  limit: number
  spent: number
  month: string
  onUpdate: () => void
}) {
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState(limit.toString())
  const pct = limit > 0 ? Math.min((spent / limit) * 100, 100) : 0
  const over = spent > limit && limit > 0

  async function save() {
    await fetch('/api/budget', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category, monthly_limit: parseFloat(value), month }),
    })
    setEditing(false)
    onUpdate()
  }

  return (
    <div className="flex items-center gap-4 py-3 border-b border-gray-800">
      <div className="w-28 text-sm text-gray-300 shrink-0">{category}</div>
      <div className="flex-1">
        <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
          <div
            className={`h-full ${over ? 'bg-red-500' : 'bg-indigo-500'} rounded-full transition-all`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
      <div className="w-24 text-right text-sm text-gray-300">
        €{spent.toFixed(0)} <span className="text-gray-600">/</span>
      </div>
      <div className="w-24">
        {editing ? (
          <input
            value={value}
            onChange={e => setValue(e.target.value)}
            onBlur={save}
            onKeyDown={e => e.key === 'Enter' && save()}
            className="h-7 text-sm bg-gray-800 border border-gray-700 text-white w-full px-2 rounded"
            autoFocus
          />
        ) : (
          <button
            onClick={() => setEditing(true)}
            className="text-sm text-gray-400 hover:text-white w-full text-left"
          >
            €{limit > 0 ? limit.toFixed(0) : 'set limit'}
          </button>
        )}
      </div>
    </div>
  )
}