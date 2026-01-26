'use client'

import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Fieldset } from '@/components/ui/fieldset'
import { Input } from '@/components/ui/input'
import { InputMask } from '@/components/ui/input-mask'
import { Label } from '@/components/ui/label'
import { useCheckout } from '@/contexts/checkout-context'
import { createPatient } from '@/lib/api'
import clsx from 'clsx'

const paymentMethods = [
  // {
  //   id: 'pix',
  //   name: 'Pix',
  //   description: 'Pagamento instantâneo via Pix',
  //   image: '/assets/payment/pix.png',
  //   requiresCard: false,
  // },
  {
    id: 'credit-card',
    name: 'Cartão de Crédito',
    description: 'Pagamento seguro via cartão de crédito',
    image: '/assets/payment/credit-card.png',
    requiresCard: true,
  },
  // {
  //   id: 'nubank',
  //   name: 'Nubank',
  //   description: 'Pagamento seguro via Nubank',
  //   image: '/assets/payment/nubank.png',
  //   requiresCard: true,
  // },
  // {
  //   id: 'google-pay',
  //   name: 'Google Pay',
  //   description: 'Pagamento seguro via Google Pay',
  //   image: '/assets/payment/google-pay.png',
  //   requiresCard: false,
  // },
  // {
  //   id: 'apple-pay',
  //   name: 'Apple Pay',
  //   description: 'Pagamento seguro via Apple Pay',
  //   image: '/assets/payment/apple-pay.png',
  //   requiresCard: false,
  // }
]

const paymentCheckoutFormSchema = z.object({
  paymentMethod: z.string().min(1, 'Selecione uma forma de pagamento'),
  cardNumber: z.string().optional(),
  expirationDate: z.string().optional(),
  cvv: z.string().optional(),
  cardholderName: z.string().optional(),
  cpf: z.string().optional(),
  couponCode: z.string().optional(),
  acceptTerms: z.boolean().refine((val) => val === true, {
    message: 'Você deve aceitar os Termos de Uso e Política de Privacidade',
  }),
}).superRefine((data, ctx) => {
  const selectedMethod = paymentMethods.find(m => m.id === data.paymentMethod)
  if (!selectedMethod?.requiresCard) return
  
  // Se requer cartão, validar campos obrigatórios
  if (!data.cardNumber || data.cardNumber.replace(/\D/g, '').length !== 16) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Número do cartão inválido',
      path: ['cardNumber'],
    })
  }
  if (!data.expirationDate || !/^\d{2}\/\d{2}$/.test(data.expirationDate)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Data de validade inválida',
      path: ['expirationDate'],
    })
  }
  if (!data.cvv || data.cvv.length !== 3) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'CVV inválido',
      path: ['cvv'],
    })
  }
  if (!data.cardholderName || data.cardholderName.trim().length < 3) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Nome deve ter no mínimo 3 caracteres',
      path: ['cardholderName'],
    })
  }
  if (!data.cpf) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'CPF é obrigatório',
      path: ['cpf'],
    })
  } else {
    const cpfNumbers = data.cpf.replace(/\D/g, '')
    if (cpfNumbers.length !== 11 || !/^\d{3}\.\d{3}\.\d{3}-\d{2}$/.test(data.cpf)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'CPF deve estar no formato 000.000.000-00',
        path: ['cpf'],
      })
    }
  }
})

type PaymentCheckoutFormData = z.infer<typeof paymentCheckoutFormSchema>

export function PaymentCheckoutForm() {
  const router = useRouter()
  const { setCurrentStep, setPaymentData, paymentData, personalData, addressData, dependentsData } = useCheckout()
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    control,
    watch,
    reset,
    setValue,
  } = useForm<PaymentCheckoutFormData>({
    resolver: zodResolver(paymentCheckoutFormSchema),
    defaultValues: paymentData || { paymentMethod: '', acceptTerms: false },
  })

  const selectedPaymentMethod = watch('paymentMethod')
  const selectedMethodData = paymentMethods.find(m => m.id === selectedPaymentMethod)

  useEffect(() => {
    if (paymentData) {
      reset(paymentData)
    }
  }, [paymentData, reset])

  const handlePaymentMethodSelect = (methodId: string) => {
    setValue('paymentMethod', methodId, { shouldValidate: true })
  }

  async function onSubmit(data: PaymentCheckoutFormData) {
    // Prevenir múltiplos submits (idempotência no frontend)
    if (hasSubmitted || isLoading) {
      return
    }

    setSubmitError(null)
    setHasSubmitted(true)
    setIsLoading(true)
    setPaymentData(data)

    if (!personalData || !addressData) {
      setSubmitError('Por favor, preencha todos os dados do formulário')
      setHasSubmitted(false) // Resetar flag em caso de erro de validação
      setIsLoading(false)
      return
    }

    try {
      const result = await createPatient(
        personalData,
        addressData,
        dependentsData,
        data
      )
      // Em caso de sucesso, não resetar flag pois vai redirecionar
      router.push(`/payment-success?paymentId=${result.paymentId}`)
    } catch (error) {
      let errorMessage = 'Erro ao finalizar compra. Tente novamente.'
      
      if (error instanceof Error) {
        const errorMsg = error.message.toLowerCase()
        
        // Mensagens específicas baseadas no tipo de erro
        if (errorMsg.includes('conexão') || errorMsg.includes('network') || errorMsg.includes('timeout')) {
          errorMessage = 'Erro de conexão. Verifique sua internet e tente novamente.'
        } else if (errorMsg.includes('já cadastrado') || errorMsg.includes('já existe')) {
          errorMessage = 'Paciente já cadastrado. Redirecionando...'
          // Se for erro de duplicata mas backend for idempotente, pode redirecionar
          // Mas como já capturamos o erro, vamos mostrar mensagem amigável
        } else if (errorMsg.includes('cpf') || errorMsg.includes('documento')) {
          errorMessage = 'Erro nos dados do documento. Verifique e tente novamente.'
        } else if (errorMsg.includes('cartão') || errorMsg.includes('card')) {
          errorMessage = 'Erro nos dados do cartão. Verifique e tente novamente.'
        } else {
          errorMessage = error.message
        }
      }
      
      setSubmitError(errorMessage)
      setHasSubmitted(false) // Resetar flag em caso de erro para permitir retry
      setIsLoading(false)
    }
  }

  function handlePrevious() {
    // Salva os dados atuais antes de voltar
    const currentData = watch()
    setPaymentData(currentData)
    setCurrentStep(3)
  }

  return (
    <div className="w-full max-w-[610px] flex flex-col items-center gap-7">
      <header className="flex flex-col gap-[15px]">
        <h1 className="text-xl font-medium text-dark font-title">
          Pagamento
        </h1>
        <p className="text-sm font-light text-secondary font-body">
          Escolha a forma de pagamento e finalize sua assinatura com segurança. Revise o total e confirme antes de concluir a compra.
        </p>
      </header>
      <form onSubmit={handleSubmit(onSubmit)} className="w-full flex flex-col gap-6">
        <div className="w-full flex flex-col gap-2">
          {paymentMethods.map((paymentMethod) => {
            const isSelected = selectedPaymentMethod === paymentMethod.id
            return (
              <div
                key={paymentMethod.id}
                className={clsx(
                  "w-full flex flex-col p-5 bg-inverted border-[0.5px] rounded-xl transition-colors cursor-pointer",
                  isSelected ? "border-accent" : "border-muted hover:border-accent/50"
                )}
                onClick={() => handlePaymentMethodSelect(paymentMethod.id)}
              >
                <div className="w-full flex items-center gap-2">
                  <div className={clsx(
                    "flex items-center justify-center size-4 rounded-full border-[0.5px] shrink-0 transition-colors",
                    isSelected ? "border-accent" : "border-muted"
                  )}>
                    {isSelected && (
                      <div className="size-[10px] rounded-full bg-accent" />
                    )}
                  </div>
                  <div className="w-full flex items-center gap-2">
                    <img src={paymentMethod.image} alt={paymentMethod.name} className="w-5" />
                    <p className="text-sm font-medium text-dark font-title">
                      {paymentMethod.name}
                    </p>
                  </div>
                </div>

                {isSelected && paymentMethod.requiresCard && (
                  <div className="w-full mt-4 pt-4 border-t border-muted flex flex-col gap-4">
                    <Fieldset error={errors.cardNumber?.message}>
                      <Label>Número do Cartão</Label>
                      <Controller
                        name="cardNumber"
                        control={control}
                        render={({ field }) => (
                          <InputMask
                            mask="credit-card"
                            placeholder="0000 0000 0000 0000"
                            value={field.value || ''}
                            onChange={(value) => field.onChange(value)}
                            className={errors.cardNumber ? 'border-alert' : ''}
                          />
                        )}
                      />
                    </Fieldset>

                    <div className="w-full grid grid-cols-2 gap-4">
                      <Fieldset error={errors.expirationDate?.message}>
                        <Label>Validade</Label>
                        <Controller
                          name="expirationDate"
                          control={control}
                          render={({ field }) => (
                            <InputMask
                              mask="expiration-date"
                              placeholder="mm/aa"
                              value={field.value || ''}
                              onChange={(value) => field.onChange(value)}
                              className={errors.expirationDate ? 'border-alert' : ''}
                            />
                          )}
                        />
                      </Fieldset>

                      <Fieldset error={errors.cvv?.message}>
                        <Label>CVV</Label>
                        <Controller
                          name="cvv"
                          control={control}
                          render={({ field }) => (
                            <InputMask
                              mask="cvv"
                              placeholder="000"
                              value={field.value || ''}
                              onChange={(value) => field.onChange(value)}
                              className={errors.cvv ? 'border-alert' : ''}
                            />
                          )}
                        />
                      </Fieldset>
                    </div>

                    <Fieldset error={errors.cardholderName?.message}>
                      <Label>Nome Impresso no Cartão</Label>
                      <Input
                        placeholder="Escreva o nome impresso no cartão"
                        {...register('cardholderName')}
                        className={errors.cardholderName ? 'border-alert' : ''}
                      />
                    </Fieldset>

                    <Fieldset error={errors.cpf?.message}>
                      <Label>CPF</Label>
                      <Controller
                        name="cpf"
                        control={control}
                        render={({ field }) => (
                          <InputMask
                            mask="cpf"
                            placeholder="000.000.000-00"
                            value={field.value || ''}
                            onChange={(value) => field.onChange(value)}
                            className={errors.cpf ? 'border-alert' : ''}
                          />
                        )}
                      />
                    </Fieldset>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {errors.paymentMethod && (
          <p className="text-[11px] font-body text-alert">
            {errors.paymentMethod.message}
          </p>
        )}

        {submitError && (
          <p className="text-[11px] font-body text-alert">
            {submitError}
          </p>
        )}

        <div className="w-full flex flex-col gap-2">
          <div className="w-full flex items-end gap-3">
            <Fieldset>
              <Label>Possui um cupom de desconto?</Label>
              <Input
                placeholder="Cupom de desconto"
                {...register('couponCode')}
              />
            </Fieldset>

            <Button
              variant="success"
              className="max-w-[73px] w-full flex items-center justify-center"
              type="button"
            >
              Aplicar
            </Button>
          </div>

          <p className="text-[10px] font-light text-secondary font-body">
            Cupons de desconto são limitados a um uso por vez. Caso queira aplicar outro cupom, o anterior deve ser removido.
          </p>
        </div>

        <div className="w-full flex flex-col gap-2">
          <Fieldset error={errors.acceptTerms?.message}>
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                id="acceptTerms"
                {...register('acceptTerms')}
                className="mt-0.5 size-4 rounded border-muted text-accent focus:ring-accent cursor-pointer"
              />
              <label
                htmlFor="acceptTerms"
                className="text-xs font-body text-secondary cursor-pointer"
              >
                Li e aceito os{' '}
                <a
                  href="#"
                  className="text-accent hover:underline"
                  onClick={(e) => {
                    e.preventDefault()
                    // TODO: Abrir modal ou link para Termos de Uso
                  }}
                >
                  Termos de Uso
                </a>
                {' '}e{' '}
                <a
                  href="#"
                  className="text-accent hover:underline"
                  onClick={(e) => {
                    e.preventDefault()
                    // TODO: Abrir modal ou link para Política de Privacidade
                  }}
                >
                  Política de Privacidade
                </a>
              </label>
            </div>
          </Fieldset>
        </div>

        <div className="w-full flex items-center gap-3">
          <Button
            variant="secondary"
            className="w-fit"
            type="button"
            onClick={handlePrevious}
          >
            Anterior
          </Button>
          <Button
            variant="primary"
            className="w-fit flex items-center gap-2"
            type="submit"
            disabled={isSubmitting || isLoading || hasSubmitted}
          >
            {(isSubmitting || isLoading) && <Loader className="animate-spin size-4" />}
            {(isSubmitting || isLoading) ? 'Finalizando...' : 'Finalizar compra'}
          </Button>
        </div>
      </form>
    </div>
  )
}

