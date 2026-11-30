import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

type EntityTextFieldProps = {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  placeholder: string
  error?: string
  disabled?: boolean
  autoComplete?: string
}

/** Champ texte contrôlé partagé par les formulaires de création et modification. */
export function EntityTextField({
  id,
  label,
  value,
  onChange,
  placeholder,
  error,
  disabled = false,
  autoComplete,
}: EntityTextFieldProps) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        autoComplete={autoComplete}
      />
      {error && <p className="text-destructive text-sm">{error}</p>}
    </div>
  )
}
