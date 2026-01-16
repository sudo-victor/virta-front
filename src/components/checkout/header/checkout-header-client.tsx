'use client'

import { Step } from "@/components/ui/step"
import { ChevronRight } from "lucide-react"
import React from "react"
import { useCheckout, CheckoutStep } from "@/contexts/checkout-context"

export function CheckoutHeaderClient({ logo }: { logo: string }) {
    const { currentStep } = useCheckout()
    
    const steps = [
        { number: 1, title: 'Dados Pessoais' },
        { number: 2, title: 'Endereço' },
        { number: 3, title: 'Dependentes' },
        { number: 4, title: 'Pagamento' },
    ]

    function getStepStatus(stepNumber: number): 'active' | 'completed' | 'disabled' {
        if (stepNumber < currentStep) {
            return 'completed'
        }
        if (stepNumber === currentStep) {
            return 'active'
        }
        return 'disabled'
    }

    return (
        <header className="w-full px-6 py-4 flex items-center gap-11 border-b-[0.5px] border-muted">
            <img src={logo} alt="Logo" className="h-10" />

            <div className="flex items-center gap-11">
                {
                    steps.map((step, index) => (
                        <React.Fragment key={`checkout-header-step-${index}`}>
                            {index !== 0 && (
                                <ChevronRight className="w-4 h-4 text-muted" />
                            )}
                            <Step 
                                key={step.number} 
                                number={step.number} 
                                title={step.title} 
                                status={getStepStatus(step.number)} 
                            />
                        </React.Fragment>
                    ))
                }
            </div>
        </header>
    )
}

