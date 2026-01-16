'use client'

import { useCheckout } from '@/contexts/checkout-context'
import { PersonalCheckoutForm } from './personal-checkout-form'
import { AddressCheckoutForm } from './address-checkout-form'
import { DependentsCheckoutForm } from './dependents-checkout-form'
import { PaymentCheckoutForm } from './payment-checkout-form'

export function CheckoutContent() {
  const { currentStep } = useCheckout()

  switch (currentStep) {
    case 1:
      return <PersonalCheckoutForm />
    case 2:
      return <AddressCheckoutForm />
    case 3:
      return <DependentsCheckoutForm />
    case 4:
      return <PaymentCheckoutForm />
    default:
      return <PersonalCheckoutForm />
  }
}
