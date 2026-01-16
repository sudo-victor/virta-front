import './globals.css'
import { getTenantConfig } from '@/lib/tenant-config'

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const tenant = process.env.TENANT || 'axia'
  const cfg = await getTenantConfig(tenant)

  const themeVars = {
    ['--color-accent' as any]: cfg.brand.styles.color.accent,
    ['--color-info' as any]: cfg.brand.styles.color.info,
    ['--color-success' as any]: cfg.brand.styles.color.success,
    ['--color-warning' as any]: cfg.brand.styles.color.warning,
    ['--color-alert' as any]: cfg.brand.styles.color.alert,
    ['--color-base' as any]: cfg.brand.styles.color.base,
    ['--color-muted' as any]: cfg.brand.styles.color.muted,
    ['--color-dark' as any]: cfg.brand.styles.color.dark,
    ['--color-secondary' as any]: cfg.brand.styles.color.secondary,
    ['--color-disabled' as any]: cfg.brand.styles.color.disabled,
    ['--color-outline' as any]: cfg.brand.styles.color.outline,
    ['--color-gray-background' as any]: cfg.brand.styles.color['gray-background'],
    ['--color-inverted' as any]: cfg.brand.styles.color.inverted,
    ['--color-placeholder' as any]: cfg.brand.styles.color.placeholder,
    ['--font-title' as any]: cfg.brand.styles.font.title,
    ['--font-body' as any]: cfg.brand.styles.font.body
  }

  return (
    <html lang="pt-BR">
      <body style={themeVars} className="font-body bg-inverted text-base">
        {children}
      </body>
    </html>
  )
}
