import { getRouteApi } from "@tanstack/react-router"
import { useCollectionExplorer } from "@/hooks/useCollectionExplorer"
import type { Parcours } from "../services/parcoursService"
import {
  DEFAULT_PARCOURS_QUERY,
  parcoursSpec,
  type ParcoursQuery,
} from "../lib/parcoursQuery"
import type { ParcoursSearch } from "../lib/parcoursSearchParams"

const route = getRouteApi("/parcours")

/** Explorateur générique câblé sur la route et la spec des parcours. */
export function useParcoursExplorer(all: Parcours[]) {
  const search = route.useSearch()
  const navigate = route.useNavigate()

  return useCollectionExplorer<Parcours, ParcoursQuery>({
    search,
    navigate: (next) =>
      navigate({ search: next as ParcoursSearch, replace: true }),
    items: all,
    defaults: DEFAULT_PARCOURS_QUERY,
    spec: parcoursSpec,
    descendingFirst: ["date"],
  })
}

export type ParcoursExplorer = ReturnType<typeof useParcoursExplorer>
