import { useMutation, useQueryClient, type QueryClient } from "@tanstack/react-query"
import { toast } from "@/components/ui/toast"
import { ApiError, getErrorMessage } from "@/lib/api"
import { parcoursKeys, ueKeys } from "@/lib/queryKeys"
import {
  createUe,
  deleteUe,
  detachUeFromParcours,
  setUeParcours,
  updateUe,
  type Ue,
  type UePayload,
} from "../services/ueService"

/** Permet aux modales de savoir qu'un enregistrement est en cours (useIsMutating). */
export const UE_MUTATION_KEY = ["ue-mutation"] as const

/**
 * Invalidations : on ne recharge que ce qui a réellement changé.
 *
 * - une UE créée / modifiée / supprimée → la liste des UE ;
 * - une attribution changée → les parcours de cette UE, plus les
 *   sous-ressources des parcours (leurs UE), mais **pas** la liste des
 *   parcours, qui n'est pas affectée.
 */
function invalidateUeList(queryClient: QueryClient) {
  return queryClient.invalidateQueries({ queryKey: ueKeys.list() })
}

function invalidateAttributions(queryClient: QueryClient, ueId: number) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: ueKeys.parcours(ueId) }),
    queryClient.invalidateQueries({ queryKey: parcoursKeys.details() }),
  ])
}

/**
 * Un 404 signifie que notre affichage est périmé (UE ou parcours supprimé par
 * un autre gestionnaire) : on recharge les listes pour refléter l'état réel,
 * comme le fait `main` pour les parcours.
 */
function resyncIfGone(queryClient: QueryClient, error: unknown) {
  if (error instanceof ApiError && error.isNotFound) {
    queryClient.invalidateQueries({ queryKey: ueKeys.list() })
    queryClient.invalidateQueries({ queryKey: parcoursKeys.list() })
  }
}

export function useCreateUe(onDone?: (ue: Ue) => void) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: UE_MUTATION_KEY,
    mutationFn: (payload: UePayload) => createUe(payload),
    onSuccess: async (ue) => {
      await invalidateUeList(queryClient)
      toast.add({
        title: "UE créée",
        description: `L'UE ${ue.numeroUe} « ${ue.intitule} » a été créée.`,
        type: "success",
      })
      onDone?.(ue)
    },
  })
}

export function useUpdateUe(onDone?: (ue: Ue) => void) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: UE_MUTATION_KEY,
    mutationFn: ({ id, payload }: { id: number; payload: UePayload }) =>
      updateUe(id, payload),
    onSuccess: async (ue) => {
      await invalidateUeList(queryClient)
      toast.add({
        title: "UE modifiée",
        description: `Les informations de ${ue.numeroUe} ont été enregistrées.`,
        type: "success",
      })
      onDone?.(ue)
    },
    onError: (error) => resyncIfGone(queryClient, error),
  })
}

export function useDeleteUe(onDone?: () => void) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: UE_MUTATION_KEY,
    mutationFn: (ue: Ue) => deleteUe(ue.id),
    onSuccess: async (_data, ue) => {
      // Les attributions de l'UE supprimée n'ont plus de raison d'être en cache.
      queryClient.removeQueries({ queryKey: ueKeys.detail(ue.id) })
      await Promise.all([
        invalidateUeList(queryClient),
        queryClient.invalidateQueries({ queryKey: parcoursKeys.details() }),
      ])
      toast.add({
        title: "UE supprimée",
        description: `L'UE ${ue.numeroUe} a été supprimée et retirée de ses parcours.`,
        type: "success",
      })
      onDone?.()
    },
    onError: (error) => resyncIfGone(queryClient, error),
  })
}

/** Remplacement complet des attributions : une seule requête. */
export function useSetUeParcours(onDone?: () => void) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: UE_MUTATION_KEY,
    mutationFn: ({ ueId, parcoursIds }: { ueId: number; parcoursIds: number[] }) =>
      setUeParcours(ueId, parcoursIds),
    onSuccess: async (ids, { ueId }) => {
      await invalidateAttributions(queryClient, ueId)
      toast.add({
        title: "Attributions enregistrées",
        description:
          ids.length === 0
            ? "Cette UE n'est plus attribuée à aucun parcours."
            : `Cette UE est désormais enseignée dans ${ids.length} parcours.`,
        type: "success",
      })
      onDone?.()
    },
    onError: (error) => {
      resyncIfGone(queryClient, error)
      toast.add({
        title: "Attributions non enregistrées",
        description: getErrorMessage(error),
        type: "error",
      })
    },
  })
}

/** Opération unitaire : retrait d'un seul parcours depuis la liste. */
export function useDetachUeParcours() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ ueId, parcoursId }: { ueId: number; parcoursId: number; label: string }) =>
      detachUeFromParcours(ueId, parcoursId),
    onSuccess: async (_data, { ueId, label }) => {
      await invalidateAttributions(queryClient, ueId)
      toast.add({
        title: "UE retirée du parcours",
        description: `L'UE n'est plus enseignée dans « ${label} ».`,
        type: "success",
      })
    },
    onError: async (error, { ueId }) => {
      // L'affichage doit refléter l'état réel du serveur, même après un échec.
      resyncIfGone(queryClient, error)
      await invalidateAttributions(queryClient, ueId)
      toast.add({
        title: "Retrait impossible",
        description: getErrorMessage(error),
        type: "error",
      })
    },
  })
}
