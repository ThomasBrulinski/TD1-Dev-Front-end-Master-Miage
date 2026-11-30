import { cn } from "@/utils/cn"

/**
 * Groupe de boutons exclusifs (« Tous / M1 / M2 »). Utilisé par la barre
 * d'outils des parcours et par celle des UE.
 */
export function ToggleFilter<V>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: Array<{ value: V; label: string }>
  value: V
  onChange: (value: V) => void
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex rounded-lg border p-0.5"
    >
      {options.map((option) => {
        const active = value === option.value
        return (
          <button
            key={option.label}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={cn(
              "h-7 flex-1 rounded-md px-3 text-sm font-medium transition-colors md:flex-none",
              active
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted",
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
