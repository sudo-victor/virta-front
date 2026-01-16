'use client'

import { SelectWithDescription } from "@/components/ui/select-with-description";
import { useCheckout } from "@/contexts/checkout-context";

export function CheckoutSidebar() {
    const { dependentsData } = useCheckout()

    const BASE_PRICE = 350.00
    const DEPENDENT_PRICE = 50.00
    const MAX_DEPENDENTS = 2

    const dependentsCount = dependentsData.length
    const dependentsTotal = dependentsCount * DEPENDENT_PRICE
    const subtotal = BASE_PRICE + dependentsTotal
    const total = subtotal

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL',
        }).format(value)
    }

    return (
        <aside className="px-6 py-7 w-full max-w-[315px] flex flex-col gap-7 bg-gray-background border-r-[0.5px] border-muted">
            <h2 className="text-[16px] text-dark font-medium font-body">
                Detalhes do Plano
            </h2>

            <SelectWithDescription
                value="1"
                options={[{ value: '1', label: 'Plano Família + 2 DEP', description: formatCurrency(BASE_PRICE) }]}
            />

            <div className="flex flex-col gap-7">
                <div className="flex items-center justify-between">
                    <p className="text-xs font-body text-[#535353]">Valor Base</p>
                    <p className="text-xs font-body text-[#535353]">{formatCurrency(BASE_PRICE)}</p>
                </div>
                <div className="flex items-center justify-between">
                    <p className="text-xs font-body text-[#535353]">Dependentes x{dependentsCount} (limite: {MAX_DEPENDENTS})</p>
                    <p className="text-xs font-body text-[#535353]">{formatCurrency(dependentsTotal)}</p>
                </div>

                <hr className="border-muted" />

                <div className="flex items-center justify-between">
                    <p className="text-xs font-body text-[#535353]">Subtotal</p>
                    <p className="text-xs font-body text-[#535353]">{formatCurrency(subtotal)}</p>
                </div>

                <hr className="border-muted" />

                <div className="flex items-center justify-between">
                    <p className="text-[16px] font-body font-semibold text-dark">Total</p>
                    <p className="text-[16px] font-body font-semibold text-dark">{formatCurrency(total)}</p>
                </div>
            </div>
        </aside>
    )
}