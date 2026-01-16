import '@/app/globals.css'
import { CheckoutHeader } from '@/components/checkout/header'
import { CheckoutSidebar } from '@/components/checkout/sidebar'
import { CheckoutProvider } from '@/contexts/checkout-context'

export default async function CheckoutLayout({ children }: { children: React.ReactNode }) {
    return (
        <CheckoutProvider>
            <div className="font-body bg-inverted text-base">
                <CheckoutHeader />
                <div className="flex h-[calc(100vh-75px)]">
                    <CheckoutSidebar />
                    <main className="flex-1">
                        {children}
                    </main>
                </div>
            </div>
        </CheckoutProvider>
    )
}
