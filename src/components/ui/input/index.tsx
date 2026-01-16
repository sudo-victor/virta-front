import { InputHTMLAttributes, forwardRef } from "react"
import clsx from "clsx"

interface InputProps extends InputHTMLAttributes<HTMLInputElement> { }

export const Input = forwardRef<HTMLInputElement, InputProps>(
    ({ className, ...props }, ref) => {
        return (
            <input
                ref={ref}
                className={clsx(
                    "w-full px-3 py-[15.5px] border-[0.5px] border-muted rounded-[4px] text-xs font-title placeholder:text-placeholder text-dark",
                    className
                )}
                {...props}
            />
        )
    }
)

Input.displayName = "Input"