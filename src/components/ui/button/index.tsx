'use client'

import { ButtonHTMLAttributes } from 'react'
import clsx from 'clsx'

type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'success'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: 'sm' | 'md' | 'lg'
}

export function Button({
  variant = 'primary',
  size = 'lg',
  className,
  ...props
}: ButtonProps) {
  const base = 'hover:brightness-90 cursor-pointer transition-all duration-300'

  const variants: Record<ButtonVariant, string> = {
    primary:
      'bg-[var(--color-accent)] text-[var(--color-inverted)] border-[0.5px] border-[var(--color-accent)] focus-visible:ring-[var(--color-accent)] rounded text-xs font-semibold font-title shadow-[0px_1px_2px_0px_rgba(0,0,0,0.25)]',

    secondary:
      'bg-[var(--color-inverted)] text-[var(--color-dark)] border-[0.5px] border-[var(--color-muted)] focus-visible:ring-[var(--color-dark)] rounded text-xs font-semibold font-title shadow-[0px_1px_2px_0px_rgba(0,0,0,0.25)]',
    tertiary:
      'text-[var(--color-dark)] text-xs font-semibold font-title',
    success:
      'bg-[var(--color-success)] text-[var(--color-inverted)] border-[0.5px] border-[var(--color-success)] focus-visible:ring-[var(--color-success)] rounded text-xs font-semibold font-title shadow-[0px_1px_2px_0px_rgba(0,0,0,0.25)]',
  }

  const sizes: Record<'sm' | 'md' | 'lg', string> = {
    sm: 'px-3 py-[9px]',
    md: 'px-4 py-[15.5px]',
    lg: 'p-4',
  }

  return (
    <button
      className={clsx(base, variants[variant], sizes[size], className)}
      {...props}
    />
  )
}
