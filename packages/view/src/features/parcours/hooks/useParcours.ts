import { useQuery } from "@tanstack/react-query"
import { getParcours } from "../services/parcoursService"

/**
 * Clés de cache hiérarchiques : la liste et les sous-ressources d'un parcours
 * vivent sous le même préfixe, ce qui permet d'invalider soit la liste seule,
 * soit uniquement les relations d'un parcours, sans jamais tout recharger.
 *
 *   ["parcours", "list"]                       → la liste
 *   ["parcours", "detail", 3]                  → un parcours
 *   ["parcours", "detail", 3, "ues"]           → les UE de ce parcours
 */
export const parcoursKeys = {
  all: ["parcours"] as const,
  list: () => [...parcoursKeys.all, "list"] as const,
  details: () => [...parcoursKeys.all, "detail"] as const,
  detail: (id: number) => [...parcoursKeys.details(), id] as const,
  ues: (id: number) => [...parcoursKeys.detail(id), "ues"] as const,
}

export function useParcours() {
  return useQuery({
    queryKey: parcoursKeys.list(),
    queryFn: getParcours,
  })
}
