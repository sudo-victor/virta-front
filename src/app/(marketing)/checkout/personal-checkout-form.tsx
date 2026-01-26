'use client'

import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Fieldset } from '@/components/ui/fieldset'
import { Input } from '@/components/ui/input'
import { InputMask } from '@/components/ui/input-mask'
import { Label } from '@/components/ui/label'
import { useCheckout } from '@/contexts/checkout-context'

const personalCheckoutFormSchema = z.object({
  firstName: z.string().min(2, 'Nome deve ter no mínimo 2 caracteres'),
  lastName: z.string().min(2, 'Sobrenome deve ter no mínimo 2 caracteres'),
  cpf: z.string()
    .min(1, 'CPF é obrigatório')
    .refine((value) => {
      const numbers = value.replace(/\D/g, '')
      if (numbers.length === 0) return false
      if (numbers.length !== 11) return false
      return /^\d{3}\.\d{3}\.\d{3}-\d{2}$/.test(value)
    }, 'CPF deve estar no formato 000.000.000-00'),
  birthDate: z.string()
    .min(1, 'Data de nascimento é obrigatória')
    .refine((value) => {
      // Valida formato DD/MM/YYYY
      const dateRegex = /^\d{2}\/\d{2}\/\d{4}$/
      if (!dateRegex.test(value)) return false
      
      // Valida se a data é válida
      const [day, month, year] = value.split('/').map(Number)
      const date = new Date(year, month - 1, day)
      return date.getDate() === day && date.getMonth() === month - 1 && date.getFullYear() === year
    }, 'Data de nascimento inválida. Use o formato DD/MM/YYYY'),
  email: z.string().email('E-mail inválido'),
  phone: z.string()
    .min(1, 'Telefone é obrigatório')
    .refine((value) => {
      const numbers = value.replace(/\D/g, '')
      if (numbers.length === 0) return false
      return numbers.length >= 10 && numbers.length <= 13
    }, 'Telefone deve ter entre 10 e 13 dígitos'),
})

type PersonalCheckoutFormData = z.infer<typeof personalCheckoutFormSchema>

export function PersonalCheckoutForm() {
  const { setCurrentStep, setPersonalData, personalData } = useCheckout()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    control,
    reset,
  } = useForm<PersonalCheckoutFormData>({
    resolver: zodResolver(personalCheckoutFormSchema),
    defaultValues: personalData || undefined,
  })

  // Carregar dados salvos quando o formulário for montado
  useEffect(() => {
    if (personalData) {
      reset(personalData)
    }
  }, [personalData, reset])

  async function onSubmit(data: PersonalCheckoutFormData) {
    setPersonalData(data)
    setCurrentStep(2)
  }

  return (

    <div className="w-full max-w-[610px] flex flex-col items-center gap-7">
      <header className="flex flex-col gap-[15px]">
        <h1 className="text-xl font-medium text-dark font-title">
          Dados Pessoais
        </h1>
        <p className="text-sm font-light text-secondary font-body">
          Preencha seus dados pessoais para continuar com a contratação do plano.
          Essas informações serão usadas para identificar o titular e manter o contato com você.
        </p>
      </header>
      <form onSubmit={handleSubmit(onSubmit)} className="w-full flex flex-col gap-6">
        <div className="grid grid-cols-2 gap-4">
          <Fieldset error={errors.firstName?.message}>
            <Label>Nome</Label>
            <Input
              placeholder="Escreva seu nome"
              {...register('firstName')}
              className={errors.firstName ? 'border-alert' : ''}
            />
          </Fieldset>
          <Fieldset error={errors.lastName?.message}>
            <Label>Sobrenome</Label>
            <Input
              placeholder="Escreva seu sobrenome"
              {...register('lastName')}
              className={errors.lastName ? 'border-alert' : ''}
            />
          </Fieldset>
        </div>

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

        <Fieldset error={errors.birthDate?.message}>
          <Label>Data de Nascimento</Label>
          <Controller
            name="birthDate"
            control={control}
            render={({ field }) => (
              <InputMask
                mask="date"
                placeholder="DD/MM/YYYY"
                value={field.value || ''}
                onChange={(value) => field.onChange(value)}
                className={errors.birthDate ? 'border-alert' : ''}
              />
            )}
          />
        </Fieldset>

        <div className="grid grid-cols-2 gap-4">
          <Fieldset error={errors.email?.message}>
            <Label>E-mail</Label>
            <Input
              type="email"
              placeholder="mail@exemple.com"
              {...register('email')}
              className={errors.email ? 'border-alert' : ''}
            />
          </Fieldset>
          <Fieldset error={errors.phone?.message}>
            <Label>Telefone</Label>
            <Controller
              name="phone"
              control={control}
              render={({ field }) => (
                <InputMask
                  mask="phone"
                  placeholder="(00) 00000-0000"
                  value={field.value || ''}
                  onChange={(value) => field.onChange(value)}
                  className={errors.phone ? 'border-alert' : ''}
                />
              )}
            />
          </Fieldset>
        </div>

        <Button
          variant="primary"
          className="w-fit"
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Enviando...' : 'Próximo'}
        </Button>
      </form>

    </div>

  )
}

