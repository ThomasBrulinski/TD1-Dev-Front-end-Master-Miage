import type { ReactNode } from "react"
import { Search, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { SortDir } from "@/lib/collection/collection"

export type SortOption<SortKey extends string> = {
  value: string
  label: string
  sort: SortKey
  dir: SortDir
}

export function sortOptionValue(sort: string, dir: SortDir): string {
  return `${sort}-${dir}`
}

type DataToolbarProps<SortKey extends string> = {
  q: string
  onSearch: (q: string) => void
  searchPlaceholder: string
  searchLabel: string
  sortOptions: Array<SortOption<SortKey>>
  sortValue: string
  onSort: (sort: SortKey, dir: SortDir) => void
  /** Filtres propres à l'entité, insérés entre la recherche et le tri. */
  filters?: ReactNode
  showReset: boolean
  onReset: () => void
}

/**
 * Barre d'outils de liste : recherche, filtres (en `children`) et tri.
 * Les filtres varient d'une entité à l'autre, le reste non — d'où le slot.
 */
export function DataToolbar<SortKey extends string>({
  q,
  onSearch,
  searchPlaceholder,
  searchLabel,
  sortOptions,
  sortValue,
  onSort,
  filters,
  showReset,
  onReset,
}: DataToolbarProps<SortKey>) {
  const currentSortOption = sortOptions.find((o) => o.value === sortValue)

  return (
    <div className="flex flex-col gap-3 border-b px-4 py-4 md:flex-row md:items-center md:px-6">
      <div className="relative flex-1">
        <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
        <Input
          type="search"
          value={q}
          onChange={(e) => onSearch(e.target.value)}
          placeholder={searchPlaceholder}
          aria-label={searchLabel}
          className="px-8 [&::-webkit-search-cancel-button]:hidden"
        />
        {q !== "" && (
          <button
            type="button"
            onClick={() => onSearch("")}
            aria-label="Effacer la recherche"
            className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      {filters}

      <div className="flex items-center gap-2 text-sm">
        <span className="text-muted-foreground whitespace-nowrap">
          Trier par
        </span>
        <Select
          value={sortValue}
          onValueChange={(val) => {
            const option = sortOptions.find((o) => o.value === val)
            if (option) onSort(option.sort, option.dir)
          }}
        >
          <SelectTrigger className="h-8 w-full md:w-44">
            <SelectValue>{currentSortOption?.label}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {sortOptions.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {showReset && (
        <Button type="button" variant="ghost" onClick={onReset}>
          <X />
          Réinitialiser
        </Button>
      )}
    </div>
  )
}
