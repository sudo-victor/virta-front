'use client'

import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Fieldset } from '@/components/ui/fieldset'
import { Input } from '@/components/ui/input'
import { InputMask } from '@/components/ui/input-mask'
import { Label } from '@/components/ui/label'
import clsx from 'clsx'
import { Select } from '@/components/ui/select'
import { fetchCEP, fetchStates, fetchCities, fetchDistricts } from '@/lib/address-api'
import { Loader } from 'lucide-react'
import { useCheckout, type AddressFormData } from '@/contexts/checkout-context'

const addressCheckoutFormSchema = z.object({
  zipcode: z.string()
    .min(1, 'CEP é obrigatório')
    .refine((value) => {
      const numbers = value.replace(/\D/g, '')
      return numbers.length === 8
    }, 'CEP deve estar no formato 00000-000'),
  addressInline: z.string().min(5, 'Endereço deve ter no mínimo 5 caracteres'),
  addressNumber: z.string().min(1, 'Número é obrigatório'),
  complement: z.string().optional(),
  state: z.string().min(1, 'Estado é obrigatório'),
  city: z.string().min(1, 'Cidade é obrigatória'),
  neighborhood: z.string().min(1, 'Bairro é obrigatório'),
})

type AddressCheckoutFormData = z.infer<typeof addressCheckoutFormSchema>

export function AddressCheckoutForm() {
  const { setCurrentStep, setAddressData, addressData } = useCheckout()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    control,
    setValue,
    watch,
    reset,
  } = useForm<AddressCheckoutFormData>({
    resolver: zodResolver(addressCheckoutFormSchema),
    defaultValues: addressData || undefined,
  })

  const [isSearchingCEP, setIsSearchingCEP] = useState(false)
  const [isFillingFromCEP, setIsFillingFromCEP] = useState(false)
  const [states, setStates] = useState<{ value: string; label: string }[]>([])
  const [cities, setCities] = useState<{ value: string; label: string }[]>([])
  const [districts, setDistricts] = useState<{ value: string; label: string }[]>([])
  const [cityIdMap, setCityIdMap] = useState<Map<string, number>>(new Map())
  const [hasLoadedSavedData, setHasLoadedSavedData] = useState(false)
  
  // Resetar flag quando o componente monta para garantir recarregamento
  useEffect(() => {
    setHasLoadedSavedData(false)
  }, [])

  const selectedState = watch('state')
  const selectedCity = watch('city')

  // Buscar estados ao carregar
  useEffect(() => {
    async function loadStates() {
      const statesData = await fetchStates()
      setStates(
        statesData.map((state) => ({
          value: state.sigla,
          label: state.nome,
        }))
      )
    }
    loadStates()
  }, [])

  // Recarregar dados salvos quando há addressData
  useEffect(() => {
    let isMounted = true
    
    async function restoreSavedData() {
      if (!addressData) {
        setHasLoadedSavedData(false)
        return
      }

      // Sempre recarregar quando há dados salvos (componente pode ter sido remontado)
      if (addressData.state) {
        setIsFillingFromCEP(true)
        
        // Carregar cidades do estado salvo
        const citiesData = await fetchCities(addressData.state)
        const cityMap = new Map<string, number>()
        const cityOptions = citiesData.map((city) => {
          cityMap.set(city.nome, city.id)
          return {
            value: city.nome,
            label: city.nome,
          }
        })

        if (!isMounted) return
        
        setCities(cityOptions)
        setCityIdMap(cityMap)

        // Se tiver cidade salva, carregar bairros
        if (addressData.city) {
          const cityId = cityMap.get(addressData.city)
          if (cityId) {
            const districtsData = await fetchDistricts(cityId)
            const districtOptions = districtsData.map((district) => ({
              value: district.nome,
              label: district.nome,
            }))
            
            if (!isMounted) return
            setDistricts(districtOptions)
          }
        }

        setIsFillingFromCEP(false)
        
        // Aguardar um pouco para garantir que as opções foram carregadas
        await new Promise(resolve => setTimeout(resolve, 150))
        
        if (!isMounted) return
        
        // Resetar formulário com dados salvos
        reset(addressData)
        setHasLoadedSavedData(true)
      } else {
        // Se não tiver estado, só resetar os outros campos
        reset(addressData)
        setHasLoadedSavedData(true)
      }
    }

    restoreSavedData()

    return () => {
      isMounted = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [addressData, reset])

  // Buscar cidades quando o estado mudar (apenas quando não está restaurando dados)
  useEffect(() => {
    async function loadCities() {
      if (isFillingFromCEP || !hasLoadedSavedData) return // Não limpa quando está preenchendo via CEP ou restaurando
      
      if (!selectedState) {
        setCities([])
        setDistricts([])
        setCityIdMap(new Map())
        setValue('city', '')
        setValue('neighborhood', '')
        return
      }

      const citiesData = await fetchCities(selectedState)
      const cityMap = new Map<string, number>()
      const cityOptions = citiesData.map((city) => {
        cityMap.set(city.nome, city.id)
        return {
          value: city.nome,
          label: city.nome,
        }
      })

      setCities(cityOptions)
      setCityIdMap(cityMap)
      
      if (!isFillingFromCEP) {
        setValue('city', '')
        setValue('neighborhood', '')
        setDistricts([])
      }
    }

    loadCities()
  }, [selectedState, setValue, isFillingFromCEP, hasLoadedSavedData])

  // Buscar bairros quando a cidade mudar (apenas quando não está restaurando dados)
  useEffect(() => {
    async function loadDistricts() {
      if (isFillingFromCEP || !hasLoadedSavedData) return // Não limpa quando está preenchendo via CEP ou restaurando
      
      if (!selectedCity || !selectedState) {
        setDistricts([])
        setValue('neighborhood', '')
        return
      }

      const cityId = cityIdMap.get(selectedCity)
      if (!cityId) {
        setDistricts([])
        setValue('neighborhood', '')
        return
      }

      const districtsData = await fetchDistricts(cityId)
      const districtOptions = districtsData.map((district) => ({
        value: district.nome,
        label: district.nome,
      }))

      setDistricts(districtOptions)
      
      if (!isFillingFromCEP) {
        setValue('neighborhood', '')
      }
    }

    loadDistricts()
  }, [selectedCity, selectedState, cityIdMap, setValue, isFillingFromCEP, hasLoadedSavedData])

  const handleSearchCEP = useCallback(async () => {
    const zipcode = watch('zipcode')
    if (!zipcode) return

    const cleanCEP = zipcode.replace(/\D/g, '')
    if (cleanCEP.length !== 8) {
      return
    }

    setIsSearchingCEP(true)
    setIsFillingFromCEP(true)
    try {
      const cepData = await fetchCEP(zipcode)
      if (cepData) {
        // Preenche endereço e complemento
        setValue('addressInline', cepData.logradouro || '')
        setValue('complement', cepData.complemento || '')

        // Se tiver estado, busca cidades primeiro
        if (cepData.uf) {
          setValue('state', cepData.uf)
          
          // Aguarda as cidades serem carregadas
          const citiesData = await fetchCities(cepData.uf)
          const cityMap = new Map<string, number>()
          const cityOptions = citiesData.map((city) => {
            cityMap.set(city.nome, city.id)
            return {
              value: city.nome,
              label: city.nome,
            }
          })

          setCities(cityOptions)
          setCityIdMap(cityMap)

          // Aguarda um pouco para garantir que o estado foi atualizado
          await new Promise(resolve => setTimeout(resolve, 100))

          // Preenche cidade se encontrada
          if (cepData.localidade && cityOptions.some(c => c.value === cepData.localidade)) {
            setValue('city', cepData.localidade)

            // Busca bairros da cidade
            const cityId = cityMap.get(cepData.localidade)
            if (cityId) {
              const districtsData = await fetchDistricts(cityId)
              const districtOptions = districtsData.map((district) => ({
                value: district.nome,
                label: district.nome,
              }))
              setDistricts(districtOptions)

              // Aguarda um pouco e preenche bairro se encontrado
              await new Promise(resolve => setTimeout(resolve, 100))
              if (cepData.bairro && districtOptions.some(d => d.value === cepData.bairro)) {
                setValue('neighborhood', cepData.bairro)
              } else if (cepData.bairro) {
                // Se o bairro não estiver na lista, adiciona manualmente
                setDistricts(prev => [...prev, { value: cepData.bairro!, label: cepData.bairro! }])
                setValue('neighborhood', cepData.bairro)
              }
            }
          } else if (cepData.localidade) {
            // Se a cidade não estiver na lista, adiciona manualmente
            setCities(prev => [...prev, { value: cepData.localidade!, label: cepData.localidade! }])
            setValue('city', cepData.localidade)
          }
        }
      }
    } catch (error) {
      console.error('Erro ao buscar CEP:', error)
    } finally {
      setIsSearchingCEP(false)
      setIsFillingFromCEP(false)
    }
  }, [watch, setValue, setCities, setCityIdMap, setDistricts])

  async function onSubmit(data: AddressCheckoutFormData) {
    setAddressData(data)
    setCurrentStep(3)
  }

  function handlePrevious() {
    // Salva os dados atuais antes de voltar
    const currentData = watch()
    setAddressData(currentData as AddressFormData)
    setCurrentStep(1)
  }

  return (
    <div className="w-full max-w-[610px] flex flex-col items-center gap-7">
      <header className="flex flex-col gap-[15px]">
        <h1 className="text-xl font-medium text-dark font-title">
          Endereço
        </h1>
        <p className="text-sm font-light text-secondary font-body">
          Informe o endereço completo do titular. Ele será utilizado para correspondências e comunicação relacionadas ao seu plano.
        </p>
      </header>
      <form onSubmit={handleSubmit(onSubmit)} className="w-full flex flex-col gap-6">
        <div className="w-full flex items-end gap-3">
          <Fieldset error={errors.zipcode?.message}>
            <Label>CEP</Label>
            <Controller
              name="zipcode"
              control={control}
              render={({ field }) => (
                <InputMask
                  mask="cep"
              placeholder="00000-000"
                  value={field.value || ''}
                  onChange={(value) => field.onChange(value)}
              className={clsx('w-full flex-1', errors.zipcode ? 'border-alert' : '')}
                />
              )}
            />
          </Fieldset>

          <Button
            variant="primary"
            className="max-w-[73px] w-full flex items-center justify-center"
            type="button"
            onClick={handleSearchCEP}
            disabled={isSearchingCEP}
          >
            {isSearchingCEP ? <Loader className="animate-spin size-4" /> : 'Buscar'}
          </Button>
        </div>

        <Fieldset error={errors.addressInline?.message}>
          <Label>Endereço</Label>
          <Input
            placeholder="Digite o endereço"
            {...register('addressInline')}
            className={clsx(errors.addressInline ? 'border-alert' : '')}
          />
        </Fieldset>

        <div className="grid grid-cols-2 gap-4">
          <Fieldset error={errors.addressNumber?.message}>
            <Label>Número</Label>
            <Input
              placeholder="000"
              {...register('addressNumber')}
              className={clsx(errors.addressNumber ? 'border-alert' : '')}
            />
          </Fieldset>
          <Fieldset error={errors.complement?.message}>
            <Label>Complemento</Label>
                <Input
                  placeholder="Escreva o complemento"
              {...register('complement')}
              className={clsx(errors.complement ? 'border-alert' : '')}
            />
          </Fieldset>
        </div>

        <Fieldset error={errors.state?.message}>
          <Label>Estado</Label>
          <Controller
            name="state"
            control={control}
            render={({ field }) => (
              <Select
                options={states}
                value={field.value}
                onChange={(value) => field.onChange(value)}
                placeholder="Selecione o estado"
                className={clsx(errors.state ? 'border-alert' : '')}
              />
            )}
          />
        </Fieldset>

        <div className="grid grid-cols-2 gap-4">
          <Fieldset error={errors.city?.message}>
            <Label>Cidade</Label>
            <Controller
              name="city"
              control={control}
              render={({ field }) => (
                <Select
                  options={cities}
                  value={field.value}
                  onChange={(value) => field.onChange(value)}
                  placeholder="Selecione a cidade"
                  disabled={!selectedState}
                  className={clsx(errors.city ? 'border-alert' : '')}
                />
              )}
            />
          </Fieldset>
          <Fieldset error={errors.neighborhood?.message}>
            <Label>Bairro</Label>
            <Controller
              name="neighborhood"
              control={control}
              render={({ field }) => (
                <Select
                  options={districts}
                  value={field.value}
                  onChange={(value) => field.onChange(value)}
                  placeholder="Selecione o bairro"
                  disabled={!selectedCity}
                  className={clsx(errors.neighborhood ? 'border-alert' : '')}
                />
              )}
            />
          </Fieldset>
        </div>

        <div className="flex items-center gap-3">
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
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Enviando...' : 'Próximo'}
          </Button>
        </div>
      </form>
    </div>
  )
}
