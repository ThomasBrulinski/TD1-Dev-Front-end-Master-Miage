import { Search, X } from "lucide-react"
import { Input } from "@/components/ui/input"
import { cn } from "@/utils/cn"

type EntitySearchFieldProps = {
  value: string
  onChange: (value: string) => void
  placeholder: string
  ariaLabel: string
  className?: string
  inputClassName?: string
}

/** Champ de recherche commun, avec effacement accessible. */
export function EntitySearchField({
  value,
  onChange,
  placeholder,
  ariaLabel,
  className,
  inputClassName,
}: EntitySearchFieldProps) {
  return (
    <div className={cn("relative", className)}>
      <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className={cn("px-8 [&::-webkit-search-cancel-button]:hidden", inputClassName)}
      />
      {value !== "" && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Effacer la recherche"
          className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:text-foreground"
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  )
}
