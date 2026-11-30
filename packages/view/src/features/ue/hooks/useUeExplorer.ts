import { getRouteApi } from "@tanstack/react-router"
import { useCollectionExplorer } from "@/hooks/useCollectionExplorer"
import type { Ue } from "../services/ueService"
import { DEFAULT_UE_QUERY, ueSpec, type UeQuery } from "../lib/ueQuery"
import type { UeSearch } from "../lib/ueSearchParams"

const route = getRouteApi("/ues")

/**
 * Même explorateur générique que pour les parcours : seuls la route, la spec
 * et les valeurs par défaut changent.
 */
export function useUeExplorer(all: Ue[]) {
  const search = route.useSearch()
  const navigate = route.useNavigate()

  return useCollectionExplorer<Ue, UeQuery>({
    search,
    navigate: (next) => navigate({ search: next as UeSearch, replace: true }),
    items: all,
    defaults: DEFAULT_UE_QUERY,
    spec: ueSpec,
    descendingFirst: ["date"],
  })
}
