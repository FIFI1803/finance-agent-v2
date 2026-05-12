export function parseCSVTransactions(csv: string): { description: string; amount: number; date: string }[] {
  const lines = csv.trim().split('\n')
  if (lines.length < 2) return []

  const headers = lines[0].split(',').map(h => h.trim().toLowerCase())
  const dateIdx = headers.findIndex(h => h === 'date')
  const descIdx = headers.findIndex(h => h.includes('description') || h.includes('narration') || h.includes('details'))
  const amountIdx = headers.findIndex(h => h === 'amount')

  if (dateIdx === -1 || descIdx === -1 || amountIdx === -1) return []

  const results: { description: string; amount: number; date: string }[] = []

  for (const line of lines.slice(1)) {
    if (!line.trim()) continue
    const cols = line.split(',').map(c => c.trim())
    const rawAmount = cols[amountIdx] ?? ''
    const amount = parseFloat(rawAmount.replace(/[^-\d.]/g, ''))
    if (isNaN(amount)) continue
    results.push({
      date: cols[dateIdx] ?? '',
      description: cols[descIdx] ?? '',
      amount,
    })
  }

  return results
}
