import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest, NextResponse } from 'next/server'
import { middleware } from '../../../middleware'

describe('auth middleware', () => {
  beforeEach(() => {
    vi.stubEnv('DASHBOARD_PASSWORD', 'testpass')
  })

  it('allows public paths', async () => {
    const req = new NextRequest('http://localhost/login')
    const res = await middleware(req)
    expect(res.status).toBe(200)
  })

  it('redirects unauthenticated requests', async () => {
    const req = new NextRequest('http://localhost/finance')
    const res = await middleware(req)
    expect(res.status).toBe(307)
  })
})