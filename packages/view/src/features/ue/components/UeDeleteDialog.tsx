import { ConfirmDialog } from "@/components/data/ConfirmDialog"
import type { Parcours } from "@/features/parcours/api"
import { useDeleteUe } from "../hooks/useUeMutations"
import type { Ue } from "../services/ueService"

/**
 * Confirmation de suppression. Elle indique explicitement que l'UE sera aussi
 * retirée des parcours où elle est enseignée, en les nommant.
 */
export function UeDeleteDialog({
  ue,
  parcours,
  open,
  onClose,
}: {
  ue: Ue
  parcours: Parcours[]
  open: boolean
  onClose: () => void
}) {
  const mutation = useDeleteUe(onClose)

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={(next) => !next && onClose()}
      title={`Supprimer ${ue.numeroUe} ?`}
      confirmLabel="Supprimer l'UE"
      pendingLabel="Suppression…"
      isPending={mutation.isPending}
      error={mutation.error instanceof Error ? mutation.error.message : null}
      onConfirm={() => mutation.mutate(ue)}
      description={
        <>
          <p>
            L'UE <strong className="text-foreground">{ue.numeroUe}</strong> «{" "}
            {ue.intitule} » sera définitivement supprimée. Cette action est
            irréversible.
          </p>
          {parcours.length > 0 && (
            <p>
              Elle sera également retirée de{" "}
              <strong className="text-foreground">
                {parcours.length}{" "}
                {parcours.length === 1 ? "parcours" : "parcours"}
              </strong>{" "}
              : {parcours.map((p) => p.nomParcours).join(", ")}. Les parcours
              eux-mêmes ne sont pas supprimés.
            </p>
          )}
        </>
      }
    />
  )
}
