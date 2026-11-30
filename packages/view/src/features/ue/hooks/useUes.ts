import { useQuery } from "@tanstack/react-query"
import { getUes } from "../services/ueService"

/**
 * Clés de cache hiérarchiques, calquées sur celles des parcours :
 *
 *   ["ues", "list"]                    → la liste des UE
 *   ["ues", "detail", 7]               → une UE
 *   ["ues", "detail", 7, "parcours"]   → les parcours de cette UE
 *
 * La liste et les relations sont donc invalidables séparément : créer une UE
 * ne refait pas les requêtes d'attribution, et changer une attribution ne
 * recharge pas la liste.
 */
export const ueKeys = {
  all: ["ues"] as const,
  list: () => [...ueKeys.all, "list"] as const,
  details: () => [...ueKeys.all, "detail"] as const,
  detail: (id: number) => [...ueKeys.details(), id] as const,
  parcours: (id: number) => [...ueKeys.detail(id), "parcours"] as const,
}

export function useUes() {
  return useQuery({
    queryKey: ueKeys.list(),
    queryFn: getUes,
  })
}
