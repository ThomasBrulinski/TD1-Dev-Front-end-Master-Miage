import {
  compareDate,
  compareText,
  type BaseQuery,
  type CollectionSpec,
} from "@/lib/collection/collection"
import type { SortOption } from "@/components/shared/DataToolbar"
import type { Ue } from "../services/ueService"

export type UeSortKey = "numero" | "intitule" | "date"

export type UeQuery = BaseQuery<UeSortKey>

export const DEFAULT_UE_QUERY: UeQuery = {
  q: "",
  sort: "numero",
  dir: "asc",
  page: 1,
  size: 10,
}

/** Tout ce qui est propre aux UE : la recherche porte sur le numéro ET l'intitulé. */
export const ueSpec: CollectionSpec<Ue, UeQuery> = {
  searchFields: (ue) => [ue.numeroUe, ue.intitule],
  comparators: {
    numero: (a, b) => compareText(a.numeroUe, b.numeroUe),
    intitule: (a, b) => compareText(a.intitule, b.intitule),
    date: (a, b) => compareDate(a.created_at, b.created_at),
  },
  tiebreak: (a, b) => compareText(a.numeroUe, b.numeroUe) || b.id - a.id,
}

export const UE_SORT_OPTIONS: Array<SortOption<UeSortKey>> = [
  { value: "numero-asc", label: "Numéro (A → Z)", sort: "numero", dir: "asc" },
  { value: "numero-desc", label: "Numéro (Z → A)", sort: "numero", dir: "desc" },
  { value: "intitule-asc", label: "Intitulé (A → Z)", sort: "intitule", dir: "asc" },
  { value: "intitule-desc", label: "Intitulé (Z → A)", sort: "intitule", dir: "desc" },
  { value: "date-desc", label: "Plus récentes", sort: "date", dir: "desc" },
  { value: "date-asc", label: "Plus anciennes", sort: "date", dir: "asc" },
]
