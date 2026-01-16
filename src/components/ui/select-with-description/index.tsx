'use client'

import { useState, useRef, useEffect } from "react"
import clsx from "clsx"

interface SelectWithDescriptionProps {
    options: { value: string; label: string; description: string }[]
    value?: string
    defaultValue?: string
    onChange?: (value: string) => void
    placeholder?: string
    disabled?: boolean
    className?: string
}

export function SelectWithDescription({
    options,
    value: controlledValue,
    defaultValue,
    onChange,
    placeholder = "Selecione...",
    disabled = false,
    className
}: SelectWithDescriptionProps) {
    const [isOpen, setIsOpen] = useState(false)
    const [internalValue, setInternalValue] = useState<string>(defaultValue || '')
    const selectRef = useRef<HTMLDivElement>(null)

    const isControlled = controlledValue !== undefined
    // Tratar string vazia como undefined para melhor compatibilidade
    const normalizedControlledValue = controlledValue === '' ? undefined : controlledValue
    const normalizedDefaultValue = defaultValue === '' ? undefined : defaultValue
    const currentValue = isControlled 
        ? (normalizedControlledValue || '') 
        : (internalValue || '')

    // Sincronizar internalValue quando controlledValue muda
    useEffect(() => {
        if (isControlled) {
            setInternalValue(normalizedControlledValue || '')
        }
    }, [normalizedControlledValue, isControlled])
    
    // Atualizar internalValue quando defaultValue muda (apenas para uncontrolled)
    useEffect(() => {
        if (!isControlled && normalizedDefaultValue !== undefined) {
            setInternalValue(normalizedDefaultValue)
        }
    }, [normalizedDefaultValue, isControlled])

    const selectedOption = options.find(opt => opt.value === currentValue && opt.value !== '')

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (selectRef.current && !selectRef.current.contains(event.target as Node)) {
                setIsOpen(false)
            }
        }

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside)
            return () => document.removeEventListener('mousedown', handleClickOutside)
        }
    }, [isOpen])

    function handleSelect(value: string) {
        if (!isControlled) {
            setInternalValue(value)
        }
        onChange?.(value)
        setIsOpen(false)
    }

    return (
        <div ref={selectRef} className={clsx("relative w-full", className)}>
            <button
                type="button"
                disabled={disabled}
                onClick={() => !disabled && setIsOpen(!isOpen)}
                className={clsx(
                    "w-full px-3 py-3 border-[0.5px] border-muted rounded text-xs font-title text-dark cursor-pointer",
                    "bg-inverted flex items-center justify-between gap-2",
                    "hover:border-accent transition-colors duration-200",
                    "focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-1",
                    disabled && "opacity-50 cursor-not-allowed",
                    !selectedOption && "text-placeholder"
                )}
            >
                <div className="flex flex-col items-start gap-1 flex-1 min-w-0">
                    <span className={clsx(
                        "text-xs font-title truncate font-medium",
                        !selectedOption && "text-placeholder"
                    )}>
                        {selectedOption?.label || placeholder}
                    </span>
                    {selectedOption?.description && (
                        <span className="text-[11px] font-body text-secondary font-light truncate leading-tight">
                            {selectedOption.description}
                        </span>
                    )}
                </div>
                <svg
                    className={clsx(
                        "w-4 h-4 transition-transform duration-200 shrink-0",
                        isOpen && "rotate-180"
                    )}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </button>

            {isOpen && (
                <div className="absolute z-50 w-full mt-1 bg-inverted border-[0.5px] border-muted rounded-[4px] shadow-[0px_4px_12px_0px_rgba(0,0,0,0.15)] overflow-hidden">
                    <div className="max-h-[240px] overflow-y-auto">
                        {options.map((option) => (
                            <button
                                key={option.value}
                                type="button"
                                onClick={() => handleSelect(option.value)}
                                className={clsx(
                                    "flex flex-col items-start gap-1 w-full px-3 py-[12px] text-left text-xs font-title transition-colors duration-150 cursor-pointer hover:brightness-90 transition-all duration-300",
                                    "hover:bg-gray-background",
                                    option.value === currentValue
                                        ? "bg-gray-background text-accent font-semibold"
                                        : "text-dark"
                                )}
                            >
                                <span className={clsx(
                                    "text-xs font-title truncate font-medium",
                                    !selectedOption && "text-placeholder"
                                )}>
                                    {option.label}
                                </span>
                                {selectedOption?.description && (
                                    <span className="text-[11px] font-body text-secondary font-light truncate leading-tight">
                                        {option.description}
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}