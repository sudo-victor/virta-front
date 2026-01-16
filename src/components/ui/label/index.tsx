export function Label({ children }: { children: React.ReactNode }) {
    return (
        <label className="text-xs text-dark font-medium font-title">{children}</label>
    )
}