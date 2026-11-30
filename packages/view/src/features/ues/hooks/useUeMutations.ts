import { useMutation, useQueryClient } from "@tanstack/react-query"
import {
  createUe,
  deleteUe,
  replaceUeParcours,
  UeApiError,
  updateUe,
  type NewUe,
  type UeFields,
  type UeWithParcours,
} from "../services/ueService"
import {
  UE_PARCOURS_QUERY_KEY,
  UES_QUERY_KEY,
  ueParcoursQueryKey,
} from "./useUes"

export const UE_MUTATION_KEY = ["ue-mutation"] as const

function useResyncOnMissingEntity() {
  const queryClient = useQueryClient()
  return (error: unknown) => {
    if (error instanceof UeApiError && error.status === 404) {
      queryClient.invalidateQueries({ queryKey: UES_QUERY_KEY })
      queryClient.invalidateQueries({ queryKey: UE_PARCOURS_QUERY_KEY })
      queryClient.invalidateQueries({ queryKey: ["parcours"] })
    }
  }
}

export function useCreateUe() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationKey: UE_MUTATION_KEY,
    mutationFn: createUe,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: UES_QUERY_KEY }),
  })
}

export function useUpdateUe() {
  const queryClient = useQueryClient()
  const resyncIfMissing = useResyncOnMissingEntity()
  return useMutation({
    mutationKey: UE_MUTATION_KEY,
    mutationFn: ({ id, data }: { id: number; data: NewUe }) => updateUe(id, data),
    onSuccess: (updated) => {
      queryClient.setQueryData<UeFields[]>(UES_QUERY_KEY, (old) =>
        old
          ?.map((ue) => (ue.id === updated.id ? updated : ue))
          .sort((a, b) =>
            a.numeroUe.localeCompare(b.numeroUe, "fr", {
              numeric: true,
              sensitivity: "base",
            }),
          ),
      )
      queryClient.setQueriesData<UeWithParcours>(
        { queryKey: UE_PARCOURS_QUERY_KEY },
        (old) => (old?.id === updated.id ? { ...old, ...updated } : old),
      )
    },
    onError: resyncIfMissing,
  })
}

export function useDeleteUe() {
  const queryClient = useQueryClient()
  const resyncIfMissing = useResyncOnMissingEntity()
  return useMutation({
    mutationKey: UE_MUTATION_KEY,
    mutationFn: deleteUe,
    onSuccess: (_data, id) => {
      queryClient.setQueryData<UeFields[]>(UES_QUERY_KEY, (old) =>
        old?.filter((ue) => ue.id !== id),
      )
      queryClient.removeQueries({ queryKey: ueParcoursQueryKey(id), exact: true })
    },
    onError: resyncIfMissing,
  })
}

export function useReplaceUeParcours() {
  const queryClient = useQueryClient()
  const resyncIfMissing = useResyncOnMissingEntity()
  return useMutation({
    mutationKey: UE_MUTATION_KEY,
    mutationFn: ({ ueId, parcoursIds }: { ueId: number; parcoursIds: number[] }) =>
      replaceUeParcours(ueId, parcoursIds),
    onSuccess: (updated) => {
      queryClient.setQueryData<UeWithParcours>(
        ueParcoursQueryKey(updated.id),
        updated,
      )
    },
    onError: (error, variables) => {
      resyncIfMissing(error)
      // Après une erreur, la réponse serveur est la seule source fiable.
      queryClient.invalidateQueries({
        queryKey: ueParcoursQueryKey(variables.ueId),
      })
    },
  })
}
