import type { ReactNode } from "react"
import { ConfirmDialog } from "@/components/shared/ConfirmDialog"
import { toast } from "@/components/ui/toast"
import { useDeleteUe } from "../hooks/useUeMutations"
import { useUeParcours } from "../hooks/useUes"
import { getUeErrorMessage, UeApiError, type Ue } from "../services/ueService"

type Props = {
  open: boolean
  ue: Ue | null
  onClose: () => void
}

export function DeleteUeDialog({ open, ue, onClose }: Props) {
  const mutation = useDeleteUe()
  const relationQuery = useUeParcours(ue?.id, open)
  const parcours = relationQuery.data?.enseigneeDans ?? []

  function close() {
    mutation.reset()
    onClose()
  }

  function confirm() {
    if (!ue || !relationQuery.isSuccess) return
    mutation.mutate(ue.id, {
      onSuccess: () => {
        toast.add({
          title: "UE supprimée",
          description: `${ue.numeroUe} a été supprimée ainsi que ses attributions aux parcours.`,
          type: "success",
        })
        close()
      },
      onError: (error) => {
        if (error instanceof UeApiError && error.status === 404) {
          toast.add({
            title: "UE déjà supprimée",
            description: "La liste des UE a été actualisée depuis le serveur.",
            type: "warning",
          })
          close()
        }
      },
    })
  }

  let description: ReactNode
  if (relationQuery.isPending || relationQuery.isFetching) {
    description = "Chargement des parcours associés avant confirmation de la suppression…"
  } else if (relationQuery.isError) {
    description = "Impossible de vérifier les parcours associés. Fermez cette fenêtre, réessayez le chargement des parcours dans le tableau, puis relancez la suppression."
  } else if (ue) {
    description = (
      <>
        Vous allez supprimer <strong>{ue.numeroUe} — {ue.intitule}</strong>.
        {parcours.length > 0 ? (
          <>
            {" "}Elle est actuellement enseignée dans {parcours.length} parcours
            ({parcours.map((p) => `${p.nomParcours} (M${p.anneeFormation})`).join(", ")}).
            Toutes ces attributions seront également supprimées.
          </>
        ) : (
          " Elle n'est attribuée à aucun parcours."
        )}
        {" "}Cette action est définitive.
      </>
    )
  } else {
    description = null
  }

  return (
    <ConfirmDialog
      open={open}
      title="Supprimer cette UE ?"
      description={description}
      confirmLabel="Supprimer définitivement"
      pendingLabel="Suppression…"
      isPending={mutation.isPending}
      confirmDisabled={!relationQuery.isSuccess || relationQuery.isFetching}
      errorMessage={mutation.isError ? getUeErrorMessage(mutation.error) : null}
      onConfirm={confirm}
      onCancel={close}
    />
  )
}
