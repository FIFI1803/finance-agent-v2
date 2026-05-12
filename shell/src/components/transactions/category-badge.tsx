'use client'
import { CATEGORIES, Category } from '@/lib/types'
import { useState } from 'react'

const COLORS: Record<Category, string> = {
  Food: 'bg-green-500/20 text-green-400',
  Transport: 'bg-blue-500/20 text-blue-400',
  Housing: 'bg-purple-500/20 text-purple-400',
  Entertainment: 'bg-pink-500/20 text-pink-400',
  Utilities: 'bg-yellow-500/20 text-yellow-400',
  Health: 'bg-red-500/20 text-red-400',
  Shopping: 'bg-orange-500/20 text-orange-400',
  Travel: 'bg-cyan-500/20 text-cyan-400',
  Savings: 'bg-indigo-500/20 text-indigo-400',
  Income: 'bg-emerald-500/20 text-emerald-400',
  Other: 'bg-zinc-500/20 text-zinc-400',
}

export function CategoryBadge({
  category,
  transactionId,
  onUpdate,
}: {
  category: Category
  transactionId: string
  onUpdate?: (id: string, category: Category) => void
}) {
  const [editing, setEditing] = useState(false)

  if (editing) {
    return (
      <select
        className="text-xs bg-zinc-800 border border-zinc-700 rounded px-2 py-1 text-white focus:outline-none focus:border-indigo-500"
        value={category}
        onChange={e => {
          onUpdate?.(transactionId, e.target.value as Category)
          setEditing(false)
        }}
        onBlur={() => setEditing(false)}
        autoFocus
      >
        {CATEGORIES.map(c => (
          <option key={c} value={c}>{c}</option>
        ))}
      </select>
    )
  }

  return (
    <button
      onClick={() => onUpdate && setEditing(true)}
      className={`text-xs px-2 py-1 rounded-full ${COLORS[category]} ${onUpdate ? 'cursor-pointer hover:opacity-80 transition-opacity' : 'cursor-default'}`}
    >
      {category}
    </button>
  )
}