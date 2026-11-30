import { ConfirmDialog } from "@/components/shared/ConfirmDialog"
import { getErrorMessage } from "@/lib/api"
import type { Parcours } from "@/features/parcours/api"
import { useDeleteUe } from "../hooks/useUeMutations"
import type { Ue } from "../services/ueService"

type Props = {
  open: boolean
  ue: Ue | null
  /** Parcours dans lesquels l'UE est actuellement enseignée. */
  parcours: Parcours[]
  onClose: () => void
}

/**
 * Confirmation de suppression. Elle indique explicitement que l'UE sera aussi
 * retirée des parcours où elle est enseignée, en les nommant.
 */
export function UeDeleteDialog({ open, ue, parcours, onClose }: Props) {
  const mutation = useDeleteUe(onClose)

  function close() {
    mutation.reset()
    onClose()
  }

  return (
    <ConfirmDialog
      open={open}
      title={ue ? `Supprimer ${ue.numeroUe} ?` : "Supprimer cette UE ?"}
      confirmLabel="Supprimer l'UE"
      isPending={mutation.isPending}
      errorMessage={mutation.isError ? getErrorMessage(mutation.error) : null}
      onConfirm={() => ue && mutation.mutate(ue)}
      onCancel={close}
      description={
        ue && (
          <>
            L'UE <strong>{ue.numeroUe}</strong> « {ue.intitule} » sera
            définitivement supprimée. Cette action est irréversible.
            {parcours.length > 0 && (
              <>
                {" "}
                Elle sera également retirée de{" "}
                <strong>{parcours.length} parcours</strong> :{" "}
                {parcours.map((p) => p.nomParcours).join(", ")}. Les parcours
                eux-mêmes ne sont pas supprimés.
              </>
            )}
          </>
        )
      }
    />
  )
}
