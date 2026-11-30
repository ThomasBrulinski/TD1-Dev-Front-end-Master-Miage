import { useMutation, useQueryClient } from "@tanstack/react-query"
import {
  ApiError,
  createParcours,
  deleteParcours,
  updateParcours,
  type NewParcours,
  type Parcours,
} from "../services/parcoursService"
import { PARCOURS_QUERY_KEY } from "./useParcours"
import { UE_PARCOURS_QUERY_KEY } from "@/features/ues/hooks/useUes"

export const PARCOURS_MUTATION_KEY = ["parcours-mutation"] as const

function useResyncIfGone() {
  const queryClient = useQueryClient()
  return (error: unknown) => {
    if (error instanceof ApiError && error.status === 404) {
      queryClient.invalidateQueries({ queryKey: PARCOURS_QUERY_KEY })
      queryClient.invalidateQueries({ queryKey: UE_PARCOURS_QUERY_KEY })
    }
  }
}

export function useCreateParcours() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationKey: PARCOURS_MUTATION_KEY,
    mutationFn: createParcours,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: PARCOURS_QUERY_KEY }),
  })
}

export function useUpdateParcours() {
  const queryClient = useQueryClient()
  const resyncIfGone = useResyncIfGone()
  return useMutation({
    mutationKey: PARCOURS_MUTATION_KEY,
    mutationFn: ({ id, data }: { id: number; data: NewParcours }) =>
      updateParcours(id, data),
    onSuccess: async (updated) => {
      queryClient.setQueryData<Parcours[]>(PARCOURS_QUERY_KEY, (old) =>
        old?.map((p) => (p.id === updated.id ? updated : p)),
      )
      // Le nom et l'année du parcours sont affichés dans les associations des UE.
      await queryClient.invalidateQueries({ queryKey: UE_PARCOURS_QUERY_KEY })
    },
    onError: resyncIfGone,
  })
}

export function useDeleteParcours() {
  const queryClient = useQueryClient()
  const resyncIfGone = useResyncIfGone()
  return useMutation({
    mutationKey: PARCOURS_MUTATION_KEY,
    mutationFn: deleteParcours,
    onSuccess: async (_data, id) => {
      queryClient.setQueryData<Parcours[]>(PARCOURS_QUERY_KEY, (old) =>
        old?.filter((p) => p.id !== id),
      )
      // Le backend retire les associations liées au parcours supprimé.
      await queryClient.invalidateQueries({ queryKey: UE_PARCOURS_QUERY_KEY })
    },
    onError: resyncIfGone,
  })
}
