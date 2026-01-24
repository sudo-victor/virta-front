'use client'

import type { PersonalFormData, AddressFormData, DependentFormData, PaymentFormData } from '@/contexts/checkout-context'

const BASE_PRICE = 350.00
const DEPENDENT_PRICE = 50.00

const paymentMethodToBillingType: Record<string, 'PIX' | 'CREDIT_CARD' | 'BOLETO'> = {
  'pix': 'PIX',
  'credit-card': 'CREDIT_CARD',
  'nubank': 'CREDIT_CARD',
  'google-pay': 'CREDIT_CARD',
  'apple-pay': 'CREDIT_CARD',
}

function getTenantId(): string {
  if (typeof document === 'undefined') return 'virta'
  const cookies = document.cookie.split(';')
  const tenantCookie = cookies.find(c => c.trim().startsWith('tenant='))
  if (tenantCookie) {
    return tenantCookie.split('=')[1]?.trim() || 'virta'
  }
  return 'virta'
}

function calculateAmount(dependentsCount: number): number {
  return BASE_PRICE + (dependentsCount * DEPENDENT_PRICE)
}

function formatDate(date: Date): string {
  return date.toISOString()
}

function getDueDate(): string {
  const date = new Date()
  date.setDate(date.getDate() + 3)
  return formatDate(date)
}

function getNextDueDate(): string {
  const date = new Date()
  date.setMonth(date.getMonth() + 1)
  return formatDate(date)
}

function parseExpirationDate(expirationDate: string): { expiryMonth: string; expiryYear: string } {
  const [month, year] = expirationDate.split('/')
  return {
    expiryMonth: month || '',
    expiryYear: `20${year || ''}`,
  }
}

function mapCheckoutDataToBackend(
  personalData: PersonalFormData,
  addressData: AddressFormData,
  dependentsData: DependentFormData[],
  paymentData: PaymentFormData
) {
  const billingType = paymentMethodToBillingType[paymentData.paymentMethod] || 'CREDIT_CARD'
  const amount = calculateAmount(dependentsData.length)

  const creditCard = billingType === 'CREDIT_CARD' && paymentData.cardNumber && paymentData.expirationDate && paymentData.cvv && paymentData.cardholderName
    ? {
        holderName: paymentData.cardholderName,
        number: paymentData.cardNumber.replace(/\s/g, ''),
        ...parseExpirationDate(paymentData.expirationDate),
        ccv: paymentData.cvv,
      }
    : undefined

  return {
    principalPatientData: {
      firstName: personalData.firstName,
      lastName: personalData.lastName,
      document: personalData.cpf.replace(/\D/g, ''),
      email: personalData.email,
      phone: personalData.phone.replace(/\D/g, ''),
      zipCode: addressData.zipcode.replace(/\D/g, ''),
      address: addressData.addressInline,
      addressNumber: addressData.addressNumber,
      complement: addressData.complement || '',
      city: addressData.city,
      state: addressData.state,
      neighborhood: addressData.neighborhood,
    },
    dependentsData: dependentsData.length > 0
      ? dependentsData.map(dep => ({
          firstName: dep.firstName,
          lastName: dep.lastName,
          document: dep.cpf.replace(/\D/g, ''),
          email: dep.email,
          phone: dep.phone.replace(/\D/g, ''),
        }))
      : undefined,
    paymentData: {
      billingType,
      dueDate: getDueDate(),
      amount,
      description: 'Assinatura do plano',
      creditCard,
    },
    subscriptionData: {
      billingType,
      nextDueDate: getNextDueDate(),
      cycle: 'MONTHLY' as const,
      amount,
      creditCard,
    },
  }
}

export async function createPatient(
  personalData: PersonalFormData,
  addressData: AddressFormData,
  dependentsData: DependentFormData[],
  paymentData: PaymentFormData
): Promise<void> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333'
  const tenantId = process.env.NEXT_PUBLIC_TENANT_ID || 'virta'

  const requestBody = mapCheckoutDataToBackend(
    personalData,
    addressData,
    dependentsData,
    paymentData
  )

  const response = await fetch(`${apiUrl}/v1/patients`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-tenant-id': tenantId,
    },
    body: JSON.stringify(requestBody),
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Erro ao processar requisição' }))
    throw new Error(errorData.error || `Erro ${response.status}: ${response.statusText}`)
  }
}
