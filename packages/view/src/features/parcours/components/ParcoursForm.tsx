import { type FormEvent } from "react"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { FormErrorAlert } from "@/components/shared/FormErrorAlert"
import { FormField } from "@/components/shared/FormField"

type ParcoursFormProps = {
  nom: string
  setNom: (value: string) => void
  annee: string
  setAnnee: (value: string) => void
  errors: { nom?: string; annee?: string }
  isPending: boolean
  errorMessage: string | null
  submitLabel: string
  submitDisabled?: boolean
  onSubmit: (e: FormEvent) => void
  onCancel: () => void
}

export function ParcoursForm({
  nom,
  setNom,
  annee,
  setAnnee,
  errors,
  isPending,
  errorMessage,
  submitLabel,
  submitDisabled = false,
  onSubmit,
  onCancel,
}: ParcoursFormProps) {
  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5">
      <FormField id="nomParcours" label="Nom du parcours *" error={errors.nom}>
        <Input
          id="nomParcours"
          placeholder="Ex. : Systèmes d'information"
          value={nom}
          onChange={(event) => setNom(event.target.value)}
          disabled={isPending}
          aria-invalid={errors.nom ? true : undefined}
          aria-describedby={errors.nom ? "nomParcours-error" : undefined}
        />
      </FormField>

      <div className="grid gap-2">
        <Label>Année de formation *</Label>
        <RadioGroup
          value={annee}
          onValueChange={setAnnee}
          disabled={isPending}
          aria-label="Année de formation"
          className="grid-cols-2"
        >
          <Label
            htmlFor="annee-1"
            className="has-data-[state=checked]:border-primary rounded-md border p-3"
          >
            <RadioGroupItem id="annee-1" value="1" />
            M1
          </Label>
          <Label
            htmlFor="annee-2"
            className="has-data-[state=checked]:border-primary rounded-md border p-3"
          >
            <RadioGroupItem id="annee-2" value="2" />
            M2
          </Label>
        </RadioGroup>
        {errors.annee && (
          <p className="text-destructive text-sm">{errors.annee}</p>
        )}
      </div>

      <FormErrorAlert
        title="L'enregistrement a échoué."
        message={errorMessage}
      />

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isPending}
        >
          Annuler
        </Button>
        <Button type="submit" disabled={isPending || submitDisabled}>
          {isPending && <Loader2 className="animate-spin" />}
          {isPending ? "Enregistrement…" : submitLabel}
        </Button>
      </DialogFooter>
    </form>
  )
}
