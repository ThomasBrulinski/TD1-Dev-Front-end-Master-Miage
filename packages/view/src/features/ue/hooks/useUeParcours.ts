import { useMemo } from "react"
import { useQueries } from "@tanstack/react-query"
import { useParcours, type Parcours } from "@/features/parcours/api"
import { getUeParcoursIds } from "../services/ueService"
import { ueKeys } from "./useUes"

export type UeParcoursEntry = {
  parcours: Parcours[]
  isPending: boolean
  isError: boolean
}

const PENDING: UeParcoursEntry = { parcours: [], isPending: true, isError: false }

export type UeParcoursIndex = {
  /** Parcours d'une UE, résolus avec les noms à jour. */
  get: (ueId: number) => UeParcoursEntry
  /** Identifiants bruts, pour pré-cocher la modale d'attribution. */
  ids: (ueId: number) => number[]
  parcoursList: Parcours[]
  isParcoursPending: boolean
}

/**
 * Charge les parcours des **UE visibles seulement** (`useQueries`), pas de
 * toute la liste : le nombre de requêtes est borné par la taille de page, quel
 * que soit le nombre total d'UE.
 *
 * Les relations ne stockent que des identifiants ; les noms viennent de la
 * liste des parcours. Un parcours renommé est donc à jour partout, et un
 * parcours supprimé est simplement filtré — jamais de parcours fantôme.
 */
export function useUeParcours(ueIds: number[]): UeParcoursIndex {
  const { data: parcoursList, isPending: isParcoursPending } = useParcours()

  const relations = useQueries({
    queries: ueIds.map((id) => ({
      queryKey: ueKeys.parcours(id),
      queryFn: () => getUeParcoursIds(id),
    })),
  })

  const parcoursById = useMemo(() => {
    const map = new Map<number, Parcours>()
    for (const p of parcoursList ?? []) map.set(p.id, p)
    return map
  }, [parcoursList])

  const byUeId = useMemo(() => {
    const map = new Map<number, { ids: number[]; isPending: boolean; isError: boolean }>()
    ueIds.forEach((id, index) => {
      const result = relations[index]
      map.set(id, {
        ids: result?.data ?? [],
        isPending: result?.isPending ?? true,
        isError: result?.isError ?? false,
      })
    })
    return map
    // `relations` change d'identité à chaque rendu : on se base sur les états utiles.
  }, [ueIds, relations])

  return {
    get: (ueId) => {
      const entry = byUeId.get(ueId)
      if (!entry) return PENDING
      return {
        parcours: entry.ids
          .map((id) => parcoursById.get(id))
          .filter((p): p is Parcours => p !== undefined),
        isPending: entry.isPending || isParcoursPending,
        isError: entry.isError,
      }
    },
    ids: (ueId) => byUeId.get(ueId)?.ids ?? [],
    parcoursList: parcoursList ?? [],
    isParcoursPending,
  }
}
