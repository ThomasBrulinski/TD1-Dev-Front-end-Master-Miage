import { useState } from "react"
import { ConfirmDialog } from "@/components/shared/ConfirmDialog"
import { toast } from "@/components/ui/toast"
import { getErrorMessage } from "@/lib/api"
import { useDeleteParcours } from "../hooks/useParcoursMutations"
import { formatAnnee } from "../lib/parcoursLabels"
import type { Parcours } from "../services/parcoursService"

type Props = {
  open: boolean
  parcours: Parcours | null
  onClose: () => void
}

export function DeleteParcoursDialog({ open, parcours, onClose }: Props) {
  const mutation = useDeleteParcours()
  const [isSecondConfirmOpen, setIsSecondConfirmOpen] = useState(false)

  function close() {
    setIsSecondConfirmOpen(false)
    mutation.reset()
    onClose()
  }

  function confirm() {
    if (!parcours) return
    mutation.mutate(parcours.id, {
      onSuccess: () => {
        toast.add({
          title: "Parcours supprimé",
          description: `Le parcours « ${parcours.nomParcours} » a été supprimé.`,
          type: "success",
        })
        close()
      },
    })
  }

  return (
    <>
      {/* 1ère pop-up : avertissement */}
      <ConfirmDialog
        open={open && !isSecondConfirmOpen}
        title="Supprimer ce parcours ?"
        description={
          parcours && (
            <>
              Vous allez supprimer <strong>{parcours.nomParcours}</strong> (
              {formatAnnee(parcours.anneeFormation)}). Cette action est
              définitive : les étudiants et les UE rattachés ne seront plus
              associés à ce parcours.
            </>
          )
        }
        confirmLabel="Supprimer définitivement"
        isPending={false}
        onConfirm={() => setIsSecondConfirmOpen(true)}
        onCancel={close}
      />

      {/* 2ème pop-up : ultime confirmation Oui / Non */}
      <ConfirmDialog
        open={open && isSecondConfirmOpen}
        title="Êtes-vous sûr ?"
        description={
          parcours && (
            <>
              Confirmez-vous vraiment la suppression définitive de{" "}
              <strong>{parcours.nomParcours}</strong> ?
            </>
          )
        }
        confirmLabel="Oui"
        cancelLabel="Non"
        isPending={mutation.isPending}
        errorMessage={mutation.isError ? getErrorMessage(mutation.error) : null}
        onConfirm={confirm}
        onCancel={close}
      />
    </>
  )
}
