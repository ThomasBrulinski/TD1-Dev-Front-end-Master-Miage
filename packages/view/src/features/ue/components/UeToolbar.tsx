import { DataToolbar, sortOptionValue } from "@/components/shared/DataToolbar"
import type { SortDir } from "@/lib/collection/collection"
import { UE_SORT_OPTIONS, type UeQuery, type UeSortKey } from "../lib/ueQuery"

export function UeToolbar({
  query,
  hasCriteria,
  onSearch,
  onSort,
  onReset,
}: {
  query: UeQuery
  hasCriteria: boolean
  onSearch: (q: string) => void
  onSort: (sort: UeSortKey, dir: SortDir) => void
  onReset: () => void
}) {
  return (
    <DataToolbar<UeSortKey>
      q={query.q}
      onSearch={onSearch}
      searchPlaceholder="Rechercher par numéro ou intitulé…"
      searchLabel="Rechercher une UE par numéro ou intitulé"
      sortOptions={UE_SORT_OPTIONS}
      sortValue={sortOptionValue(query.sort, query.dir)}
      onSort={onSort}
      showReset={hasCriteria}
      onReset={onReset}
    />
  )
}
