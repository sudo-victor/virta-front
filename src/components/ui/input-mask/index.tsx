'use client'

import { InputHTMLAttributes, useState, useCallback, forwardRef } from "react"
import clsx from "clsx"

type MaskType = 'cpf' | 'phone' | 'cep' | 'credit-card' | 'expiration-date' | 'cvv' | 'date'

interface InputMaskProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
    mask?: MaskType
    value?: string
    onChange?: (value: string) => void
}

function applyCPFMask(value: string): string {
    const numbers = value.replace(/\D/g, '')
    if (numbers.length <= 3) return numbers
    if (numbers.length <= 6) return `${numbers.slice(0, 3)}.${numbers.slice(3)}`
    if (numbers.length <= 9) return `${numbers.slice(0, 3)}.${numbers.slice(3, 6)}.${numbers.slice(6)}`
    return `${numbers.slice(0, 3)}.${numbers.slice(3, 6)}.${numbers.slice(6, 9)}-${numbers.slice(9, 11)}`
}

function applyPhoneMask(value: string): string {
    const numbers = value.replace(/\D/g, '')
    
    // Se começar com 55 (código do Brasil) e tiver mais de 2 dígitos
    if (numbers.startsWith('55') && numbers.length > 2) {
        const withoutCountry = numbers.slice(2)
        if (withoutCountry.length === 0) return '+55'
        if (withoutCountry.length <= 2) return `+55 (${withoutCountry}`
        if (withoutCountry.length <= 7) return `+55 (${withoutCountry.slice(0, 2)}) ${withoutCountry.slice(2)}`
        return `+55 (${withoutCountry.slice(0, 2)}) ${withoutCountry.slice(2, 7)}-${withoutCountry.slice(7, 11)}`
    }
    
    // Formato brasileiro sem código do país (aceita até 11 dígitos)
    if (numbers.length === 0) return ''
    if (numbers.length <= 2) return `(${numbers}`
    if (numbers.length <= 7) return `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`
    return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7, 11)}`
}

function applyCEPMask(value: string): string {
    const numbers = value.replace(/\D/g, '')
    if (numbers.length <= 5) return numbers
    return `${numbers.slice(0, 5)}-${numbers.slice(5, 8)}`
}

function applyCreditCardMask(value: string): string {
    const numbers = value.replace(/\D/g, '')
    if (numbers.length <= 4) return numbers
    if (numbers.length <= 8) return `${numbers.slice(0, 4)} ${numbers.slice(4)}`
    if (numbers.length <= 12) return `${numbers.slice(0, 4)} ${numbers.slice(4, 8)} ${numbers.slice(8)}`
    return `${numbers.slice(0, 4)} ${numbers.slice(4, 8)} ${numbers.slice(8, 12)} ${numbers.slice(12, 16)}`
}

function applyExpirationDateMask(value: string): string {
    const numbers = value.replace(/\D/g, '')
    if (numbers.length <= 2) return numbers
    return `${numbers.slice(0, 2)}/${numbers.slice(2, 4)}`
}

function applyCVVMask(value: string): string {
    const numbers = value.replace(/\D/g, '')
    return numbers.slice(0, 3)
}

function applyDateMask(value: string): string {
    const numbers = value.replace(/\D/g, '')
    if (numbers.length <= 2) return numbers
    if (numbers.length <= 4) return `${numbers.slice(0, 2)}/${numbers.slice(2)}`
    return `${numbers.slice(0, 2)}/${numbers.slice(2, 4)}/${numbers.slice(4, 8)}`
}

function getMaxLength(mask?: MaskType): number | undefined {
    if (!mask) return undefined
    if (mask === 'cpf') return 14 // 000.000.000-00
    if (mask === 'phone') return 18 // +55 (00) 00000-0000 ou (00) 00000-0000
    if (mask === 'cep') return 9 // 00000-000
    if (mask === 'credit-card') return 19 // 0000 0000 0000 0000
    if (mask === 'expiration-date') return 5 // mm/aa
    if (mask === 'cvv') return 3 // 000
    if (mask === 'date') return 10 // DD/MM/YYYY
    return undefined
}

export const InputMask = forwardRef<HTMLInputElement, InputMaskProps>(
    ({
        mask,
        value,
        onChange,
        className,
        ...props
    }, ref) => {
        const [internalValue, setInternalValue] = useState<string>(value || '')
        const isControlled = value !== undefined
        const currentValue = isControlled ? value : internalValue

        const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
            const inputValue = e.target.value
            let maskedValue = inputValue

            if (mask === 'cpf') {
                maskedValue = applyCPFMask(inputValue)
            } else if (mask === 'phone') {
                maskedValue = applyPhoneMask(inputValue)
            } else if (mask === 'cep') {
                maskedValue = applyCEPMask(inputValue)
            } else if (mask === 'credit-card') {
                maskedValue = applyCreditCardMask(inputValue)
            } else if (mask === 'expiration-date') {
                maskedValue = applyExpirationDateMask(inputValue)
            } else if (mask === 'cvv') {
                maskedValue = applyCVVMask(inputValue)
            } else if (mask === 'date') {
                maskedValue = applyDateMask(inputValue)
            }

            // Previne valores maiores que o máximo permitido
            const maxLength = getMaxLength(mask)
            if (maxLength && maskedValue.length > maxLength) {
                return
            }

            if (!isControlled) {
                setInternalValue(maskedValue)
            }
            onChange?.(maskedValue)
        }, [mask, onChange, isControlled])

        return (
            <input
                ref={ref}
                className={clsx(
                    "w-full px-3 py-[15.5px] border-[0.5px] border-muted rounded-[4px] text-xs font-title placeholder:text-placeholder text-dark",
                    className
                )}
                value={currentValue}
                onChange={handleChange}
                maxLength={getMaxLength(mask)}
                {...props}
            />
        )
    }
)

InputMask.displayName = "InputMask"

