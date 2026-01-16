'use client'

import { useEffect, useState } from 'react'
import { Info } from 'lucide-react'

// Força renderização dinâmica para evitar problemas no build
export const dynamic = 'force-dynamic'

export default function Page() {
  const [logo, setLogo] = useState<string>('/tenants/virta/logo.png')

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

    // Redirecionar após 5 segundos
    const timer = setTimeout(() => {
      window.location.href = 'https://virtatelemedicina.rapidoc.tech/login'
    }, 5000)

    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="w-full">
      <header className="w-full px-6 py-4 flex items-center justify-center border-b-[0.5px] border-muted">
        <img src={logo} alt="Logo" className="h-10" />
      </header>

      <div className="pt-[150px] mx-auto w-[420px] flex flex-col items-center gap-[22px] py-[40px]">
        <img src="/assets/payment/success.png" alt="Logo" className="w-[109px] h-[109px]" />
        <p className="text-[28px] font-medium font-title text-dark">Plano contratado com sucesso!</p>
        <p
          className="font-light font-body text-dark text-center"
        >
          Por favor aguarde enquanto direcionamos você para a triagem...
        </p>
        <div
          className="p-3 bg-gray-background rounded-md border-[0.5px] border-muted flex items-center gap-2"
        >
          <Info />
          <p className="text-sm font-body text-secondary">
            O login e a senha foram enviados para seu e-mail cadastrado. Cheque sua caixa de entrada.
          </p>
        </div>
      </div>
    </div>
  )
}
