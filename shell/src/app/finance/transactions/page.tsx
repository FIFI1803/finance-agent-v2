import { TransactionTable } from '@/components/transactions/transaction-table'

export default function TransactionsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Transactions</h1>
        <p className="mt-1 text-zinc-500">Search, filter and recategorize your transactions</p>
      </div>
      <div className="rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-6">
        <TransactionTable />
      </div>
    </div>
  )
}