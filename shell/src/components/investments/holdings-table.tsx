'use client'
import type { Investment } from '@/lib/types'

function calcPnL(shares: number, avgBuy: number, currentPrice: number) {
  const costBasis = shares * avgBuy
  const marketValue = shares * currentPrice
  return { pnl: marketValue - costBasis, pct: ((marketValue - costBasis) / costBasis) * 100 }
}

export function HoldingsTable({
  holdings,
  onDelete,
}: {
  holdings: (Investment & { current_price?: number })[]
  onDelete?: (id: string) => void
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-800 text-gray-400 text-left">
            <th className="pb-3 font-medium">Ticker</th>
            <th className="pb-3 font-medium">Shares</th>
            <th className="pb-3 font-medium">Avg Price</th>
            <th className="pb-3 font-medium">Current</th>
            <th className="pb-3 font-medium">Value</th>
            <th className="pb-3 font-medium">P&L</th>
          </tr>
        </thead>
        <tbody>
          {holdings.map(h => {
            const price = h.current_price ?? h.avg_buy_price
            const { pnl, pct } = calcPnL(h.shares, h.avg_buy_price, price)
            return (
              <tr key={h.id} className="border-b border-gray-800/50 hover:bg-gray-800/30">
                <td className="py-3 text-white font-medium">{h.ticker}</td>
                <td className="py-3 text-gray-300">{h.shares}</td>
                <td className="py-3 text-gray-300">€{h.avg_buy_price.toFixed(2)}</td>
                <td className="py-3 text-gray-300">€{price.toFixed(2)}</td>
                <td className="py-3 text-white">€{(h.shares * price).toFixed(2)}</td>
                <td className={`py-3 ${pnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {pnl >= 0 ? '+' : ''}€{pnl.toFixed(2)} ({pct.toFixed(1)}%)
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}