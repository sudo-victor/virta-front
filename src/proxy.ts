import { NextResponse, type NextRequest } from 'next/server'

function normalizeTenant(t: string | null | undefined) {
  const safe = (t ?? '').toLowerCase().trim()
  return /^[a-z0-9-]+$/.test(safe) ? safe : null
}

export function proxy(req: NextRequest) {
  const url = req.nextUrl
  const host = (req.headers.get('host') ?? '').split(':')[0]
  let tenant: string | null = null

  if (host.includes('localhost')) {
    tenant = normalizeTenant(url.searchParams.get('tenant')) ?? 'virta'
  } else {
    tenant = normalizeTenant(host.split('.')[0]) ?? 'virta'
  }

  const res = NextResponse.next()
  res.cookies.set('tenant', tenant, { path: '/', httpOnly: false })
  return res
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|tenants/).*)'],
}
