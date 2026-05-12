'use client'
import { useState } from 'react'

export function GoalForm({ onSuccess }: { onSuccess?: () => void }) {
  const [name, setName] = useState('')
  const [target, setTarget] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    await fetch('/api/savings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, target_amount: parseFloat(target), current_amount: 0 }),
    })
    setName('')
    setTarget('')
    onSuccess?.()
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        value={name}
        onChange={e => setName(e.target.value)}
        placeholder="Goal name"
        className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm"
      />
      <input
        type="number"
        value={target}
        onChange={e => setTarget(e.target.value)}
        placeholder="Target"
        className="w-32 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm"
      />
      <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700">
        Add
      </button>
    </form>
  )
}