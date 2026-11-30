import {
  DataToolbar,
  sortOptionValue,
  type SortOption,
} from "@/components/shared/DataToolbar"
import { ToggleFilter } from "@/components/shared/ToggleFilter"
import type { SortDir } from "@/lib/collection/collection"
import {
  ANNEE_OPTIONS,
  PARCOURS_SORT_OPTIONS,
  type AnneeFilter,
  type ParcoursQuery,
  type ParcoursSortKey,
} from "../lib/parcoursQuery"

type ParcoursToolbarProps = {
  query: ParcoursQuery
  hasCriteria: boolean
  onSearch: (q: string) => void
  onAnnee: (annee: AnneeFilter) => void
  onSort: (sort: ParcoursSortKey, dir: SortDir) => void
  onReset: () => void
}

export function ParcoursToolbar({
  query,
  hasCriteria,
  onSearch,
  onAnnee,
  onSort,
  onReset,
}: ParcoursToolbarProps) {
  return (
    <DataToolbar<ParcoursSortKey>
      q={query.q}
      onSearch={onSearch}
      searchPlaceholder="Rechercher un parcours…"
      searchLabel="Rechercher un parcours par nom"
      sortOptions={PARCOURS_SORT_OPTIONS as Array<SortOption<ParcoursSortKey>>}
      sortValue={sortOptionValue(query.sort, query.dir)}
      onSort={onSort}
      showReset={hasCriteria}
      onReset={onReset}
      filters={
        <ToggleFilter<AnneeFilter>
          label="Filtrer par année de formation"
          options={ANNEE_OPTIONS}
          value={query.annee}
          onChange={onAnnee}
        />
      }
    />
  )
}
