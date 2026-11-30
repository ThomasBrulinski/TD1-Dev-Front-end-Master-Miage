import { X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { EntitySearchField } from "@/components/shared/EntitySearchField"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/utils/cn"
import {
  hasActiveCriteria,
  type ParcoursQuery,
  type SortDir,
  type SortKey,
} from "../lib/parcoursQuery"

const SORT_OPTIONS: {
  value: string
  label: string
  sort: SortKey
  dir: SortDir
}[] = [
  { value: "date-desc", label: "Plus récents", sort: "date", dir: "desc" },
  { value: "date-asc", label: "Plus anciens", sort: "date", dir: "asc" },
  { value: "nom-asc", label: "Nom (A → Z)", sort: "nom", dir: "asc" },
  { value: "nom-desc", label: "Nom (Z → A)", sort: "nom", dir: "desc" },
  { value: "annee-asc", label: "Année (M1 → M2)", sort: "annee", dir: "asc" },
  { value: "annee-desc", label: "Année (M2 → M1)", sort: "annee", dir: "desc" },
]

const ANNEE_OPTIONS: { value: ParcoursQuery["annee"]; label: string }[] = [
  { value: null, label: "Tous" },
  { value: 1, label: "M1" },
  { value: 2, label: "M2" },
]

type ParcoursToolbarProps = {
  query: ParcoursQuery
  onSearch: (q: string) => void
  onAnnee: (annee: ParcoursQuery["annee"]) => void
  onSort: (sort: SortKey, dir: SortDir) => void
  onReset: () => void
}

export function ParcoursToolbar({
  query,
  onSearch,
  onAnnee,
  onSort,
  onReset,
}: ParcoursToolbarProps) {
  const sortValue = `${query.sort}-${query.dir}`
  const currentSortOption = SORT_OPTIONS.find((o) => o.value === sortValue)

  return (
    <div className="flex flex-col gap-3 border-b px-4 py-4 md:flex-row md:items-center md:px-6">
      <EntitySearchField
        className="flex-1"
        value={query.q}
        onChange={onSearch}
        placeholder="Rechercher un parcours…"
        ariaLabel="Rechercher un parcours par nom"
      />

      <div
        role="group"
        aria-label="Filtrer par année de formation"
        className="inline-flex rounded-lg border p-0.5"
      >
        {ANNEE_OPTIONS.map((option) => {
          const active = query.annee === option.value
          return (
            <button
              key={option.label}
              type="button"
              aria-pressed={active}
              onClick={() => onAnnee(option.value)}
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

      <div className="flex items-center gap-2 text-sm">
        <span className="text-muted-foreground whitespace-nowrap">
          Trier par
        </span>
        <Select
          value={sortValue}
          onValueChange={(val) => {
            const option = SORT_OPTIONS.find((o) => o.value === val)
            if (option) onSort(option.sort, option.dir)
          }}
        >
          <SelectTrigger className="h-8 w-full md:w-44">
            <SelectValue>{currentSortOption?.label}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {hasActiveCriteria(query) && (
        <Button type="button" variant="ghost" onClick={onReset}>
          <X />
          Réinitialiser
        </Button>
      )}
    </div>
  )
}
