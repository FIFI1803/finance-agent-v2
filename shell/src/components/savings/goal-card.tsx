'use client'
import { useState } from 'react'

export function GoalCard({
  goal,
  onUpdate,
}: {
  goal: { id: string; name: string; target_amount: number; current_amount: number }
  onUpdate?: () => void
}) {
  const percent = goal.target_amount > 0 ? (goal.current_amount / goal.target_amount) * 100 : 0
  const remaining = goal.target_amount - goal.current_amount

  return (
    <div className="p-4 rounded-xl bg-gray-900/50 border border-gray-800">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-medium text-white">{goal.name}</h3>
        <span className="text-sm text-gray-500">{percent.toFixed(0)}%</span>
      </div>
      <div className="h-2 bg-gray-800 rounded-full overflow-hidden mb-3">
        <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${Math.min(percent, 100)}%` }} />
      </div>
      <div className="flex justify-between text-sm">
        <span className="text-gray-400">€{goal.current_amount.toFixed(0)}</span>
        <span className="text-gray-600">/</span>
        <span className="text-gray-400">€{goal.target_amount.toFixed(0)}</span>
      </div>
      {remaining > 0 && (
        <p className="text-xs text-gray-500 mt-2">€{remaining.toFixed(0)} remaining</p>
      )}
    </div>
  )
}