import { useMutation, useQueryClient } from "@tanstack/react-query"
import { ApiError } from "@/lib/api"
import { parcoursKeys, ueKeys } from "@/lib/queryKeys"
import {
  createParcours,
  deleteParcours,
  updateParcours,
  type NewParcours,
  type Parcours,
} from "../services/parcoursService"

/** Permet aux modales de savoir qu'un enregistrement est en cours (useIsMutating). */
export const PARCOURS_MUTATION_KEY = ["parcours-mutation"] as const

/**
 * Si le serveur répond 404, c'est que notre liste est périmée : on la
 * recharge pour que l'affichage reflète l'état réel.
 */
function useResyncIfGone() {
  const queryClient = useQueryClient()
  return (error: unknown) => {
    if (error instanceof ApiError && error.isNotFound) {
      queryClient.invalidateQueries({ queryKey: parcoursKeys.list() })
    }
  }
}

export function useCreateParcours() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationKey: PARCOURS_MUTATION_KEY,
    mutationFn: createParcours,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: parcoursKeys.list() }),
  })
}

export function useUpdateParcours() {
  const queryClient = useQueryClient()
  const resyncIfGone = useResyncIfGone()
  return useMutation({
    mutationKey: PARCOURS_MUTATION_KEY,
    mutationFn: ({ id, data }: { id: number; data: NewParcours }) =>
      updateParcours(id, data),
    // Le serveur renvoie le parcours à jour : on l'écrit directement dans la
    // liste, sans refetch. Les pages qui affichent ce nom (dont la page UE)
    // le lisent depuis cette même liste et sont donc à jour immédiatement.
    onSuccess: (updated) =>
      queryClient.setQueryData<Parcours[]>(parcoursKeys.list(), (old) =>
        old?.map((p) => (p.id === updated.id ? updated : p)),
      ),
    onError: resyncIfGone,
  })
}

export function useDeleteParcours() {
  const queryClient = useQueryClient()
  const resyncIfGone = useResyncIfGone()
  return useMutation({
    mutationKey: PARCOURS_MUTATION_KEY,
    mutationFn: deleteParcours,
    onSuccess: (_data, id) => {
      queryClient.setQueryData<Parcours[]>(parcoursKeys.list(), (old) =>
        old?.filter((p) => p.id !== id),
      )
      queryClient.removeQueries({ queryKey: parcoursKeys.detail(id) })
      // Le backend casse aussi les attributions (ON DELETE CASCADE) : les
      // parcours mis en cache pour les UE ne sont plus fiables.
      queryClient.invalidateQueries({ queryKey: ueKeys.details() })
    },
    onError: resyncIfGone,
  })
}
