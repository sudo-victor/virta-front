export function FormError({ message }: { message?: string }) {
  if (!message) return null
  
  return (
    <span className="text-[11px] font-body text-alert">
      {message}
    </span>
  )
}

