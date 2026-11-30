import { useIsMutating } from "@tanstack/react-query"
import { EntityFormDialog } from "@/components/shared/EntityFormDialog"
import { UE_MUTATION_KEY } from "../hooks/useUeMutations"
import { useUeForm } from "../hooks/useUeForm"
import type { Ue } from "../services/ueService"
import { UeForm } from "./UeForm"

type Props = {
  open: boolean
  ue: Ue | null
  onClose: () => void
}

function UeFormContent({ ue, onClose }: Pick<Props, "ue" | "onClose">) {
  const form = useUeForm(ue, onClose)

  return (
    <UeForm
      numeroUe={form.numeroUe}
      setNumeroUe={form.setNumeroUe}
      intitule={form.intitule}
      setIntitule={form.setIntitule}
      errors={form.errors}
      isPending={form.isPending}
      errorMessage={form.errorMessage}
      submitLabel={form.isEdit ? "Enregistrer" : "Créer l'UE"}
      submitDisabled={!form.isDirty}
      onSubmit={form.handleSubmit}
      onCancel={onClose}
    />
  )
}

export function UeFormDialog({ open, ue, onClose }: Props) {
  const isSaving = useIsMutating({ mutationKey: UE_MUTATION_KEY }) > 0

  return (
    <EntityFormDialog
      open={open}
      isSaving={isSaving}
      onClose={onClose}
      title={ue ? "Modifier l'UE" : "Nouvelle UE"}
      description={
        ue
          ? "Modifiez le numéro ou l'intitulé de cette unité d'enseignement."
          : "Renseignez le numéro unique et l'intitulé de la nouvelle UE."
      }
    >
      <UeFormContent key={ue?.id ?? "new"} ue={ue} onClose={onClose} />
    </EntityFormDialog>
  )
}
