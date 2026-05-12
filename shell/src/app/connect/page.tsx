import { redirect } from 'next/navigation'

// Redirect to the API route which handles the GoCardless requisition flow
export default function ConnectPage() {
  redirect('/api/gocardless/connect')
}