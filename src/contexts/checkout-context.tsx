'use client'

import { createContext, useContext, useState, ReactNode } from 'react'

export type CheckoutStep = 1 | 2 | 3 | 4

interface CheckoutContextType {
  currentStep: CheckoutStep
  setCurrentStep: (step: CheckoutStep) => void
  personalData: PersonalFormData | null
  setPersonalData: (data: PersonalFormData | null) => void
  addressData: AddressFormData | null
  setAddressData: (data: AddressFormData | null) => void
  dependentsData: DependentFormData[]
  setDependentsData: (data: DependentFormData[]) => void
  paymentData: PaymentFormData | null
  setPaymentData: (data: PaymentFormData | null) => void
}

export interface PersonalFormData {
  firstName: string
  lastName: string
  cpf: string
  birthDate: string
  email: string
  phone: string
}

export interface AddressFormData {
  zipcode: string
  addressInline: string
  addressNumber: string
  complement?: string
  state: string
  city: string
  neighborhood: string
}

export interface DependentFormData {
  id: string
  firstName: string
  lastName: string
  cpf: string
  birthDate: string
  email: string
  phone: string
}

export interface PaymentFormData {
  paymentMethod: string
  cardNumber?: string
  expirationDate?: string
  cvv?: string
  cardholderName?: string
  cpf?: string
  couponCode?: string
  acceptTerms: boolean
}

const CheckoutContext = createContext<CheckoutContextType | undefined>(undefined)

export function CheckoutProvider({ children }: { children: ReactNode }) {
  const [currentStep, setCurrentStep] = useState<CheckoutStep>(1)
  const [personalData, setPersonalData] = useState<PersonalFormData | null>(null)
  const [addressData, setAddressData] = useState<AddressFormData | null>(null)
  const [dependentsData, setDependentsData] = useState<DependentFormData[]>([])
  const [paymentData, setPaymentData] = useState<PaymentFormData | null>(null)

  return (
    <CheckoutContext.Provider
      value={{
        currentStep,
        setCurrentStep,
        personalData,
        setPersonalData,
        addressData,
        setAddressData,
        dependentsData,
        setDependentsData,
        paymentData,
        setPaymentData,
      }}
    >
      {children}
    </CheckoutContext.Provider>
  )
}

export function useCheckout() {
  const context = useContext(CheckoutContext)
  if (context === undefined) {
    throw new Error('useCheckout must be used within a CheckoutProvider')
  }
  return context
}

