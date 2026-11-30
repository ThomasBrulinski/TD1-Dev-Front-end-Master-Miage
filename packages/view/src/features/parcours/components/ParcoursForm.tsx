import { type FormEvent } from "react"
import { EntityFormFooter } from "@/components/shared/EntityFormFooter"
import { EntityTextField } from "@/components/shared/EntityTextField"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"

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
      <EntityTextField
        id="nomParcours"
        label="Nom du parcours *"
        placeholder="Ex. : Systèmes d'information"
        value={nom}
        onChange={setNom}
        error={errors.nom}
        disabled={isPending}
      />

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

      <EntityFormFooter
        isPending={isPending}
        errorMessage={errorMessage}
        submitLabel={submitLabel}
        submitDisabled={submitDisabled}
        onCancel={onCancel}
      />
    </form>
  )
}
