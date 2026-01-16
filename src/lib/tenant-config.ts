import 'server-only'
import { readFile } from 'fs/promises'
import { join } from 'path'

export async function getTenantConfig(tenantId: string) {
  // Durante o build, ler diretamente do filesystem
  if (process.env.NEXT_PHASE === 'phase-production-build' || process.env.NODE_ENV === 'production') {
    try {
      const configPath = join(process.cwd(), 'public', 'tenants', tenantId, 'config.json')
      const fileContent = await readFile(configPath, 'utf-8')
      return JSON.parse(fileContent)
    } catch (error) {
      throw new Error(`Tenant config not found for ${tenantId}: ${error}`)
    }
  }

  // Durante runtime/desenvolvimento, usar fetch
  const base =
    process.env.NEXT_PUBLIC_BASE_URL ||
    (typeof window === 'undefined' ? 'http://localhost:3000' : '')
  
  try {
    const res = await fetch(`${base}/tenants/${tenantId}/config.json`, {
      cache: process.env.NODE_ENV === 'development' ? 'no-store' : 'force-cache',
    })
    if (!res.ok) throw new Error(`Tenant config not found for ${tenantId}`)
    return res.json()
  } catch (error) {
    // Fallback para filesystem se fetch falhar
    try {
      const configPath = join(process.cwd(), 'public', 'tenants', tenantId, 'config.json')
      const fileContent = await readFile(configPath, 'utf-8')
      return JSON.parse(fileContent)
    } catch (fsError) {
      throw new Error(`Tenant config not found for ${tenantId}`)
    }
  }
}
