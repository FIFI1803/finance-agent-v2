'use client'
import { useState } from 'react'

export function HoldingForm({ onSuccess }: { onSuccess?: () => void }) {
  const [ticker, setTicker] = useState('')
  const [shares, setShares] = useState('')
  const [avgPrice, setAvgPrice] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    await fetch('/api/investments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ticker: ticker.toUpperCase(),
        shares: parseFloat(shares),
        avg_buy_price: parseFloat(avgPrice),
      }),
    })
    setTicker(''); setShares(''); setAvgPrice('')
    onSuccess?.()
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2 items-end">
      <input
        value={ticker}
        onChange={e => setTicker(e.target.value)}
        placeholder="Ticker"
        className="w-24 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm"
      />
      <input
        type="number"
        value={shares}
        onChange={e => setShares(e.target.value)}
        placeholder="Shares"
        className="w-24 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm"
      />
      <input
        type="number"
        value={avgPrice}
        onChange={e => setAvgPrice(e.target.value)}
        placeholder="Avg Price"
        className="w-28 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm"
      />
      <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700">
        Add
      </button>
    </form>
  )
}