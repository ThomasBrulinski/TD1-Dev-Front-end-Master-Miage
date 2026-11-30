import { useIsMutating } from "@tanstack/react-query"
import { FormDialog } from "@/components/shared/FormDialog"
import { useParcoursForm } from "../hooks/useParcoursForm"
import { PARCOURS_MUTATION_KEY } from "../hooks/useParcoursMutations"
import type { Parcours } from "../services/parcoursService"
import { ParcoursForm } from "./ParcoursForm"

type Props = {
  open: boolean
  /** null = création, sinon modification de ce parcours */
  parcours: Parcours | null
  onClose: () => void
}

function ParcoursFormContent({
  parcours,
  onClose,
}: Pick<Props, "parcours" | "onClose">) {
  const form = useParcoursForm(parcours, onClose)

  return (
    <ParcoursForm
      nom={form.nom}
      setNom={form.setNom}
      annee={form.annee}
      setAnnee={form.setAnnee}
      errors={form.errors}
      isPending={form.isPending}
      errorMessage={form.errorMessage}
      submitLabel={form.isEdit ? "Enregistrer" : "Créer le parcours"}
      submitDisabled={!form.isDirty}
      onSubmit={form.handleSubmit}
      onCancel={onClose}
    />
  )
}

export function ParcoursFormDialog({ open, parcours, onClose }: Props) {
  const isSaving = useIsMutating({ mutationKey: PARCOURS_MUTATION_KEY }) > 0
  const isEdit = parcours !== null

  return (
    <FormDialog
      open={open}
      onOpenChange={(next) => !next && onClose()}
      isPending={isSaving}
      title={isEdit ? "Modifier le parcours" : "Nouveau parcours"}
      description={
        isEdit
          ? "Corrigez le nom ou l'année. La liste sera mise à jour dès l'enregistrement."
          : "Le parcours sera ajouté à la liste dès sa création."
      }
    >
      {/* Démonté à chaque fermeture + key : état neuf, pré-rempli, à chaque ouverture */}
      <ParcoursFormContent
        key={parcours?.id ?? "new"}
        parcours={parcours}
        onClose={onClose}
      />
    </FormDialog>
  )
}
