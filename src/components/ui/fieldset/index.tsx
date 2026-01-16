export function Fieldset({ children, error }: { children: React.ReactNode; error?: string }) {
    return (
        <fieldset className="w-full flex flex-col gap-2 relative">
            {children}
            <span 
                className={`absolute -bottom-5 left-0 text-[11px] font-body text-alert min-h-[16px] transition-opacity duration-150 ${error ? 'opacity-100' : 'opacity-0'}`}
                aria-live="polite"
                aria-atomic="true"
            >
                {error || '\u00A0'}
            </span>
        </fieldset>
    )
}