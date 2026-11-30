import {
  compareDate,
  compareText,
  type BaseQuery,
  type CollectionSpec,
} from "@/lib/collection/collection"
import type { SortOption } from "@/components/shared/DataToolbar"
import type { Parcours } from "../services/parcoursService"

export type ParcoursSortKey = "nom" | "annee" | "date"
export type AnneeFilter = 1 | 2 | null

/** Requête de la liste des parcours = base commune + filtre année. */
export type ParcoursQuery = BaseQuery<ParcoursSortKey> & {
  annee: AnneeFilter
}

export const DEFAULT_PARCOURS_QUERY: ParcoursQuery = {
  q: "",
  annee: null,
  sort: "date",
  dir: "desc",
  page: 1,
  size: 10,
}

/** Tout ce qui est propre aux parcours : où chercher, quoi filtrer, comment trier. */
export const parcoursSpec: CollectionSpec<Parcours, ParcoursQuery> = {
  searchFields: (p) => [p.nomParcours],
  matches: (p, query) => query.annee === null || p.anneeFormation === query.annee,
  comparators: {
    nom: (a, b) => compareText(a.nomParcours, b.nomParcours),
    annee: (a, b) => a.anneeFormation - b.anneeFormation,
    date: (a, b) => compareDate(a.created_at, b.created_at),
  },
  tiebreak: (a, b) => compareText(a.nomParcours, b.nomParcours) || b.id - a.id,
}

export const PARCOURS_SORT_OPTIONS: Array<SortOption<ParcoursSortKey>> = [
  { value: "date-desc", label: "Plus récents", sort: "date", dir: "desc" },
  { value: "date-asc", label: "Plus anciens", sort: "date", dir: "asc" },
  { value: "nom-asc", label: "Nom (A → Z)", sort: "nom", dir: "asc" },
  { value: "nom-desc", label: "Nom (Z → A)", sort: "nom", dir: "desc" },
  { value: "annee-asc", label: "Année (M1 → M2)", sort: "annee", dir: "asc" },
  { value: "annee-desc", label: "Année (M2 → M1)", sort: "annee", dir: "desc" },
]

export const ANNEE_OPTIONS: Array<{ value: AnneeFilter; label: string }> = [
  { value: null, label: "Tous" },
  { value: 1, label: "M1" },
  { value: 2, label: "M2" },
]
