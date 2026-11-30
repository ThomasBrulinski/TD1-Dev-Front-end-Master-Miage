import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { FormDialog } from "@/components/data/FormDialog"
import { FormErrorAlert } from "@/components/data/FormErrorAlert"
import { FormField } from "@/components/data/FormField"
import { useUeForm } from "../hooks/useUeForm"
import { NUMERO_UE_HINT } from "../lib/ueValidation"
import type { Ue } from "../services/ueService"

/**
 * Formulaire unique pour la création et la modification : seules les étiquettes
 * changent. La modale est verrouillée pendant l'enregistrement.
 */
export function UeFormDialog({
  ue,
  open,
  onClose,
}: {
  /** `null` = création, sinon modification de cette UE. */
  ue: Ue | null
  open: boolean
  onClose: () => void
}) {
  const form = useUeForm(ue, onClose)

  return (
    <FormDialog
      open={open}
      onOpenChange={(next) => !next && onClose()}
      isPending={form.isPending}
      title={form.isEdit ? `Modifier ${ue?.numeroUe}` : "Nouvelle UE"}
      description={
        form.isEdit
          ? "Le numéro et l'intitulé peuvent être corrigés à tout moment."
          : "Renseignez le numéro et l'intitulé de l'unité d'enseignement."
      }
    >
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
          title={
            form.isEdit
              ? "L'UE n'a pas été modifiée."
              : "L'UE n'a pas été créée."
          }
          error={form.submitError}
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
          <Button type="submit" disabled={form.isPending}>
            {form.isPending && <Loader2 className="animate-spin" />}
            {form.isPending
              ? "Enregistrement…"
              : form.isEdit
                ? "Enregistrer"
                : "Créer l'UE"}
          </Button>
        </DialogFooter>
      </form>
    </FormDialog>
  )
}
