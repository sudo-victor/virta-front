import 'server-only'

export async function getTenantConfig(tenantId: string) {
  const base =
    process.env.NEXT_PUBLIC_BASE_URL ||
    (typeof window === 'undefined' ? 'http://localhost:3000' : '')
  const res = await fetch(`${base}/tenants/${tenantId}/config.json`, {
    cache: process.env.NODE_ENV === 'development' ? 'no-store' : 'force-cache',
  })
  if (!res.ok) throw new Error(`Tenant config not found for ${tenantId}`)
  return res.json()
}
