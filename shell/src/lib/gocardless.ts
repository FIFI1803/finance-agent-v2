const BASE = 'https://bankaccountdata.gocardless.com/api/v2'

async function token(): Promise<string> {
  const res = await fetch(`${BASE}/token/new/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      secret_id: process.env.GOCARDLESS_SECRET_ID,
      secret_key: process.env.GOCARDLESS_SECRET_KEY,
    }),
  })
  const data = await res.json() as { access: string }
  return data.access
}

export function buildTransactionId(date: string, amount: number, description: string): string {
  return `${date}_${amount}_${description}`
}

export async function createRequisition(redirectUrl: string): Promise<{ link: string }> {
  const access = await token()
  const res = await fetch(`${BASE}/requisitions/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${access}` },
    body: JSON.stringify({
      redirect: redirectUrl,
      institution_id: process.env.GOCARDLESS_INSTITUTION_ID ?? 'REVOLUT_REVOGB21',
    }),
  })
  return res.json() as Promise<{ link: string }>
}

export async function getRequisition(ref: string): Promise<{ accounts: string[] }> {
  const access = await token()
  const res = await fetch(`${BASE}/requisitions/${ref}/`, {
    headers: { Authorization: `Bearer ${access}` },
  })
  return res.json() as Promise<{ accounts: string[] }>
}

export async function getAccountDetails(
  accountId: string
): Promise<{ name: string; iban: string; balance: number; currency: string }> {
  const access = await token()
  const [detailsRes, balancesRes] = await Promise.all([
    fetch(`${BASE}/accounts/${accountId}/details/`, {
      headers: { Authorization: `Bearer ${access}` },
    }),
    fetch(`${BASE}/accounts/${accountId}/balances/`, {
      headers: { Authorization: `Bearer ${access}` },
    }),
  ])

  const details = (await detailsRes.json()) as { account?: { name?: string; iban?: string; currency?: string } }
  const balances = (await balancesRes.json()) as { balances?: { balanceAmount?: { amount?: string } }[] }

  const balance = parseFloat(balances.balances?.[0]?.balanceAmount?.amount ?? '0')

  return {
    name: details.account?.name ?? accountId,
    iban: details.account?.iban ?? '',
    balance,
    currency: details.account?.currency ?? 'EUR',
  }
}

export async function getTransactions(
  accountId: string,
  dateFrom?: string
): Promise<unknown[]> {
  const access = await token()
  const params = dateFrom ? `?date_from=${dateFrom}` : ''
  const res = await fetch(`${BASE}/accounts/${accountId}/transactions/${params}`, {
    headers: { Authorization: `Bearer ${access}` },
  })
  const data = (await res.json()) as { transactions?: { booked?: unknown[] } }
  return data.transactions?.booked ?? []
}
