import { NextResponse } from 'next/server'
import { createRequisition } from '@/lib/gocardless'

export async function GET() {
  const redirectUrl = `${process.env.NEXT_PUBLIC_APP_URL}/api/gocardless/callback`
  const requisition = await createRequisition(redirectUrl)
  return NextResponse.redirect(requisition.link)
}