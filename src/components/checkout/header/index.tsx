import { getTenantConfig } from "@/lib/tenant-config"
import { CheckoutHeaderClient } from "./checkout-header-client"

export async function CheckoutHeader() {
    const tenant = process.env.TENANT || 'axia'
    const config = await getTenantConfig(tenant)
    
    return <CheckoutHeaderClient logo={config.brand.logo} />
}