'use client'
import { useEffect, useState } from 'react'
import { CategoryBadge } from './category-badge'
import type { Transaction, Category } from '@/lib/types'
import { format } from '@/lib/utils'

export function TransactionTable() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/transactions').then(r => r.json()).then(d => { setTransactions(d); setLoading(false) })
  }, [])

  const handleUpdate = async (id: string, category: Category) => {
    await fetch('/api/transactions', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, category }),
    })
    setTransactions(ts => ts.map(t => t.id === id ? { ...t, category } : t))
  }

  if (loading) return <div className="text-gray-400">Loading...</div>

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-800 text-gray-400 text-left">
            <th className="pb-3 font-medium">Date</th>
            <th className="pb-3 font-medium">Description</th>
            <th className="pb-3 font-medium">Category</th>
            <th className="pb-3 font-medium text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map(t => (
            <tr key={t.id} className="border-b border-gray-800/50 hover:bg-gray-800/30">
              <td className="py-3 text-gray-400">{format.date(t.date)}</td>
              <td className="py-3 text-white">{t.merchant || t.description}</td>
              <td className="py-3">
                <CategoryBadge category={t.category} transactionId={t.id} onUpdate={handleUpdate} />
              </td>
              <td className={`py-3 text-right ${t.amount >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {format.currency(t.amount, t.currency)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}