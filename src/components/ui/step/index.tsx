import clsx from "clsx"
import { Check } from "lucide-react"

export type StepProps = {
    number: number
    title: string
    status: 'active' | 'completed' | 'disabled'
}

export function Step({ number, title, status = 'active' }: StepProps) {
    const statusClasses = {
        active: 'border-accent text-accent',
        completed: 'border-success text-success bg-success',
        disabled: 'border-muted text-disabled',
    }
    return (
      <div className="flex items-center gap-3">
        <div className={clsx("w-5.5 h-5.5 flex items-center justify-center rounded-full border-[0.5px] text-xs", statusClasses[status])}>
            {status === 'completed' ? <Check className="w-4 h-4 text-inverted" /> : number}
        </div>
        <p className={clsx("text-sm font-medium font-title bg-transparent", statusClasses[status])}>{title}</p>
      </div>
    )
}