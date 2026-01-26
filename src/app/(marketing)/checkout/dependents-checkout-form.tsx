'use client'

import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Fieldset } from '@/components/ui/fieldset'
import { Input } from '@/components/ui/input'
import { InputMask } from '@/components/ui/input-mask'
import { Label } from '@/components/ui/label'
import { useCheckout, type DependentFormData } from '@/contexts/checkout-context'
import { Info, Pencil, Plus, Trash, UserRound } from 'lucide-react'

const dependentsCheckoutFormSchema = z.object({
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

type DependentsCheckoutFormData = z.infer<typeof dependentsCheckoutFormSchema>

const MAX_DEPENDENTS = 2

export function DependentsCheckoutForm() {
  const { 
    setCurrentStep, 
    dependentsData, 
    setDependentsData, 
  } = useCheckout()
  
  const [dependents, setDependents] = useState<DependentFormData[]>(dependentsData)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    control,
    reset,
    watch,
  } = useForm<DependentsCheckoutFormData>({
    resolver: zodResolver(dependentsCheckoutFormSchema),
  })

  useEffect(() => {
    setDependents(dependentsData)
  }, [dependentsData])

  function formatCPF(cpf: string) {
    return cpf || '000.000.000-00'
  }

  function formatPhone(phone: string) {
    return phone || '(00) 00000-0000'
  }

  function handlePrevious() {
    setDependentsData(dependents)
    setCurrentStep(2)
  }

  function handleAddNew() {
    if (dependents.length >= MAX_DEPENDENTS) {
      return
    }
    reset()
    setEditingId(null)
    setIsFormOpen(true)
  }

  function handleEdit(id: string) {
    const dependent = dependents.find(d => d.id === id)
    if (dependent) {
      reset({
        firstName: dependent.firstName,
        lastName: dependent.lastName,
        cpf: dependent.cpf,
        birthDate: dependent.birthDate,
        email: dependent.email,
        phone: dependent.phone,
      })
      setEditingId(id)
      setIsFormOpen(true)
    }
  }

  function handleCancel() {
    reset()
    setEditingId(null)
    setIsFormOpen(false)
  }

  function handleRemove(id: string) {
    setDependents(prev => prev.filter(d => d.id !== id))
  }

  async function onSubmit(data: DependentsCheckoutFormData) {
    if (editingId) {
      setDependents(prev => prev.map(d => 
        d.id === editingId ? { ...data, id: editingId } : d
      ))
    } else {
      const newDependent: DependentFormData = {
        ...data,
        id: Date.now().toString(),
      }
      setDependents(prev => [...prev, newDependent])
    }
    
    reset()
    setEditingId(null)
    setIsFormOpen(false)
  }

  async function handleNext() {
    setDependentsData(dependents)
    setCurrentStep(4)
  }

  const canAddMore = dependents.length < MAX_DEPENDENTS

  return (
    <div className="w-full max-w-[610px] flex flex-col items-center gap-7">
      <header className="flex flex-col gap-[15px]">
        <h1 className="text-xl font-medium text-dark font-title">
          Cadastro de Dependentes
        </h1>
        <p className="text-sm font-light text-secondary font-body">
          Cadastre os dependentes que farão parte do plano, de acordo com o limite disponível. Você poderá revisar ou editar essas informações antes de finalizar a contratação.
        </p>
      </header>

      <div className="w-full flex items-center gap-2 border-[0.5px] border-muted rounded-md p-3 bg-gray-background">
        <Info className="size-[18px] text-secondary" />
        <p className="text-xs text-secondary font-body">
          O plano <span className="font-semibold">Plano Família + 2 DEP</span> permite a adição de no máximo {MAX_DEPENDENTS} dependentes. 
          {dependents.length > 0 && (
            <span> Você adicionou {dependents.length} de {MAX_DEPENDENTS}.</span>
          )}
        </p>
      </div>


      {/* Lista de Dependentes */}
      {dependents.map((dependent) => (
        <div key={dependent.id} className="w-full flex items-center justify-between gap-2 border-[0.5px] border-muted rounded-xl p-5 bg-inverted">
          <div className="flex items-center gap-4">
            <div className='flex items-center justify-center size-[46px] rounded-full bg-accent'>
              <UserRound className="size-6 text-inverted" />
            </div>

            <div className="flex flex-col gap-1">
              <p className="text-sm font-medium text-dark font-title p-0">
                {dependent.firstName} {dependent.lastName}
              </p>
              <div className="flex gap-[14px]">
                <p className="text-xs text-secondary font-body font-light">{formatCPF(dependent.cpf)}</p>
                <p className="text-xs text-secondary font-body font-light">{dependent.email}</p>
                <p className="text-xs text-secondary font-body font-light">{formatPhone(dependent.phone)}</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button 
              variant="secondary" 
              className="w-fit"
              onClick={() => handleEdit(dependent.id)}
              disabled={isFormOpen}
            >
              <Pencil className="size-4 text-accent" />
            </Button>
            <Button 
              variant="secondary" 
              className="w-fit"
              onClick={() => handleRemove(dependent.id)}
              disabled={isFormOpen}
            >
              <Trash className="size-4 text-alert" />
            </Button>
          </div>
        </div>
      ))}

      <section className="w-full flex flex-col gap-4">
        {isFormOpen && (
          <form onSubmit={handleSubmit(onSubmit)} className="p-5 w-full flex flex-col gap-6 border-[0.5px] border-muted rounded-xl bg-inverted">
            <h2 className="text-sm font-medium text-dark font-title">
              {editingId ? 'Editar dependente' : 'Cadastrar novo dependente'}
            </h2>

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
                    placeholder="+55 (00) 00000-0000"
                    value={field.value || ''}
                    onChange={(value) => field.onChange(value)}
                    className={errors.phone ? 'border-alert' : ''}
                  />
                )}
              />
            </Fieldset>
          </div>

            <div className="flex items-center gap-2">
              <Button
                variant="success"
                className="w-fit"
                size="sm"
                type="submit"
                disabled={isSubmitting}
              >
                {editingId ? 'Atualizar' : 'Salvar'}
              </Button>

              <Button
                variant="secondary"
                className="w-fit"
                size="sm"
                type="button"
                onClick={handleCancel}
              >
                Cancelar
              </Button>
            </div>
          </form>
        )}

        {!isFormOpen && canAddMore && (
          <Button 
            variant="tertiary" 
            className="w-fit text-accent flex items-center gap-1" 
            size="sm"
            onClick={handleAddNew}
          >
            <Plus className="size-3 text-accent" /> Adicionar novo dependente
          </Button>
        )}

        {!canAddMore && !isFormOpen && (
          <div className="w-full flex items-center gap-2 border-[0.5px] border-muted rounded-md p-3 bg-gray-background">
            <Info className="size-[18px] text-secondary" />
            <p className="text-xs text-secondary font-body">
              Você atingiu o limite máximo de {MAX_DEPENDENTS} dependentes.
            </p>
          </div>
        )}
      </section>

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
          className="w-fit"
          type="button"
          onClick={handleNext}
          disabled={isFormOpen}
        >
          Próximo
        </Button>
      </div>
    </div>

  )
}

