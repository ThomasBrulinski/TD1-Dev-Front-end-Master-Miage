import { useIsMutating } from "@tanstack/react-query"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { FormDialog } from "@/components/shared/FormDialog"
import { FormErrorAlert } from "@/components/shared/FormErrorAlert"
import { FormField } from "@/components/shared/FormField"
import { useUeForm } from "../hooks/useUeForm"
import { UE_MUTATION_KEY } from "../hooks/useUeMutations"
import { NUMERO_UE_HINT } from "../lib/ueValidation"
import type { Ue } from "../services/ueService"

type Props = {
  open: boolean
  /** null = création, sinon modification de cette UE */
  ue: Ue | null
  onClose: () => void
}

function UeFormContent({ ue, onClose }: Pick<Props, "ue" | "onClose">) {
  const form = useUeForm(ue, onClose)

  return (
    <form onSubmit={form.handleSubmit} noValidate className="grid gap-5">
      <FormField
        id="numeroUe"
        label="Numéro de l'UE *"
        error={form.fieldErrors.numeroUe}
        hint={NUMERO_UE_HINT}
      >
        <Input
          id="numeroUe"
          placeholder="Ex. : UE-ASIW-01"
          value={form.numeroUe}
          onChange={(event) => form.setNumeroUe(event.target.value)}
          disabled={form.isPending}
          autoComplete="off"
          aria-invalid={form.fieldErrors.numeroUe ? true : undefined}
          aria-describedby={
            form.fieldErrors.numeroUe ? "numeroUe-error" : "numeroUe-hint"
          }
        />
      </FormField>

      <FormField
        id="intituleUe"
        label="Intitulé *"
        error={form.fieldErrors.intitule}
      >
        <Input
          id="intituleUe"
          placeholder="Ex. : Architecture des systèmes d'information web"
          value={form.intitule}
          onChange={(event) => form.setIntitule(event.target.value)}
          disabled={form.isPending}
          aria-invalid={form.fieldErrors.intitule ? true : undefined}
          aria-describedby={
            form.fieldErrors.intitule ? "intituleUe-error" : undefined
          }
        />
      </FormField>

      <FormErrorAlert
        title="L'enregistrement a échoué."
        message={form.errorMessage}
      />

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={form.isPending}
        >
          Annuler
        </Button>
        <Button type="submit" disabled={form.isPending || !form.isDirty}>
          {form.isPending && <Loader2 className="animate-spin" />}
          {form.isPending
            ? "Enregistrement…"
            : form.isEdit
              ? "Enregistrer"
              : "Créer l'UE"}
        </Button>
      </DialogFooter>
    </form>
  )
}

/**
 * Formulaire unique pour la création et la modification : seules les étiquettes
 * changent. La modale est verrouillée pendant l'enregistrement.
 */
export function UeFormDialog({ open, ue, onClose }: Props) {
  const isSaving = useIsMutating({ mutationKey: UE_MUTATION_KEY }) > 0
  const isEdit = ue !== null

  return (
    <FormDialog
      open={open}
      onOpenChange={(next) => !next && onClose()}
      isPending={isSaving}
      title={isEdit ? `Modifier ${ue.numeroUe}` : "Nouvelle UE"}
      description={
        isEdit
          ? "Le numéro et l'intitulé peuvent être corrigés à tout moment."
          : "Renseignez le numéro et l'intitulé de l'unité d'enseignement."
      }
    >
      {/* Démonté à chaque fermeture + key : état neuf, pré-rempli, à chaque ouverture */}
      <UeFormContent key={ue?.id ?? "new"} ue={ue} onClose={onClose} />
    </FormDialog>
  )
}
