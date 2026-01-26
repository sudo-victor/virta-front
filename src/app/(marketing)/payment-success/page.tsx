'use client'

import { useEffect, useState, useRef } from 'react'
import { Info, Loader } from 'lucide-react'
import { useSearchParams } from 'next/navigation'
import { checkPaymentStatus } from '@/lib/api'

// Força renderização dinâmica para evitar problemas no build
export const dynamic = 'force-dynamic'

const POLLING_INTERVAL = 3000 // 3 segundos
const MAX_ATTEMPTS = 30 // 30 tentativas = 90 segundos
const REDIRECT_DELAY = 2500 // 2.5 segundos após confirmação

export default function Page() {
  const [logo, setLogo] = useState<string>('/tenants/virta/logo.png')
  const [status, setStatus] = useState<'checking' | 'confirmed' | 'timeout' | 'error'>('checking')
  const [error, setError] = useState<string | null>(null)
  const searchParams = useSearchParams()
  const paymentId = searchParams.get('paymentId')
  const attemptsRef = useRef(0)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const redirectTimerRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    // Garantir que só executa no cliente
    if (typeof window === 'undefined') return

    // Buscar o logo do tenant
    const tenant = process.env.NEXT_PUBLIC_TENANT || 'virta'
    fetch(`/tenants/${tenant}/config.json`)
      .then((res) => res.json())
      .then((config) => {
        setLogo(config.brand.logo)
      })
      .catch(() => {
        // Fallback para o logo padrão se falhar
        setLogo('/tenants/virta/logo.png')
      })

    // Verificar se paymentId foi fornecido
    if (!paymentId) {
      setError('ID do pagamento não encontrado. Por favor, tente novamente.')
      setStatus('error')
      return
    }

    // Função para verificar status do pagamento
    const checkStatus = async () => {
      try {
        attemptsRef.current += 1

        const result = await checkPaymentStatus(paymentId)

        if (result.isActive || result.status === 'ACTIVE') {
          // Pagamento confirmado!
          setStatus('confirmed')
          
          // Limpar intervalo
          if (intervalRef.current) {
            clearInterval(intervalRef.current)
            intervalRef.current = null
          }

          // Redirecionar após delay
          redirectTimerRef.current = setTimeout(() => {
            window.location.href = 'https://virtatelemedicina.rapidoc.tech/login'
          }, REDIRECT_DELAY)
        } else if (attemptsRef.current >= MAX_ATTEMPTS) {
          // Timeout atingido
          setStatus('timeout')
          if (intervalRef.current) {
            clearInterval(intervalRef.current)
            intervalRef.current = null
          }
        }
        // Se não confirmado e ainda dentro do limite, continua polling
      } catch (err) {
        console.error('Erro ao verificar status do pagamento:', err)
        
        // Se for erro de não encontrado ou similar, pode ser que ainda não foi criado
        // Continuar tentando até o timeout
        if (attemptsRef.current >= MAX_ATTEMPTS) {
          setStatus('timeout')
          if (intervalRef.current) {
            clearInterval(intervalRef.current)
            intervalRef.current = null
          }
        }
      }
    }

    // Iniciar polling
    checkStatus() // Primeira verificação imediata
    intervalRef.current = setInterval(checkStatus, POLLING_INTERVAL)

    // Cleanup
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current)
      }
    }
  }, [paymentId])

  const getStatusMessage = () => {
    switch (status) {
      case 'checking':
        return 'Aguardando confirmação do pagamento...'
      case 'confirmed':
        return 'Pagamento confirmado! Redirecionando...'
      case 'timeout':
        return 'Aguardando confirmação. Você receberá um e-mail quando o pagamento for confirmado.'
      case 'error':
        return error || 'Erro ao verificar status do pagamento.'
      default:
        return 'Aguardando confirmação do pagamento...'
    }
  }

  return (
    <div className="w-full">
      <header className="w-full px-6 py-4 flex items-center justify-center border-b-[0.5px] border-muted">
        <img src={logo} alt="Logo" className="h-10" />
      </header>

      <div className="pt-[150px] mx-auto w-[420px] flex flex-col items-center gap-[22px] py-[40px]">
        {status === 'confirmed' ? (
          <img src="/assets/payment/success.png" alt="Sucesso" className="w-[109px] h-[109px]" />
        ) : status === 'checking' ? (
          <Loader className="w-[109px] h-[109px] text-primary animate-spin" />
        ) : (
          <img src="/assets/payment/success.png" alt="Aguardando" className="w-[109px] h-[109px] opacity-50" />
        )}
        
        <p className="text-[28px] font-medium font-title text-dark">
          {status === 'confirmed' 
            ? 'Plano contratado com sucesso!' 
            : status === 'timeout'
            ? 'Pagamento em processamento'
            : 'Processando pagamento...'}
        </p>
        
        <p className="font-light font-body text-dark text-center">
          {getStatusMessage()}
        </p>
        
        <div className="p-3 bg-gray-background rounded-md border-[0.5px] border-muted flex items-center gap-2">
          <Info />
          <p className="text-sm font-body text-secondary">
            {status === 'confirmed' 
              ? 'O login e a senha foram enviados para seu e-mail cadastrado. Cheque sua caixa de entrada.'
              : 'Você receberá um e-mail quando o pagamento for confirmado.'}
          </p>
        </div>
      </div>
    </div>
  )
}
