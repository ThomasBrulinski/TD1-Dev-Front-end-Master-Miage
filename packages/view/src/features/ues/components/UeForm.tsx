import type { FormEvent } from "react"
import { EntityFormFooter } from "@/components/shared/EntityFormFooter"
import { EntityTextField } from "@/components/shared/EntityTextField"

type Props = {
  numeroUe: string
  setNumeroUe: (value: string) => void
  intitule: string
  setIntitule: (value: string) => void
  errors: { numeroUe?: string; intitule?: string }
  isPending: boolean
  errorMessage: string | null
  submitLabel: string
  submitDisabled?: boolean
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onCancel: () => void
}

export function UeForm({
  numeroUe,
  setNumeroUe,
  intitule,
  setIntitule,
  errors,
  isPending,
  errorMessage,
  submitLabel,
  submitDisabled = false,
  onSubmit,
  onCancel,
}: Props) {
  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5">
      <EntityTextField
        id="numeroUe"
        label="Numéro de l'UE *"
        placeholder="Ex. : UE-ASIW-01"
        value={numeroUe}
        onChange={setNumeroUe}
        error={errors.numeroUe}
        disabled={isPending}
        autoComplete="off"
      />

      <EntityTextField
        id="intitule"
        label="Intitulé *"
        placeholder="Ex. : Architecture des systèmes d'information"
        value={intitule}
        onChange={setIntitule}
        error={errors.intitule}
        disabled={isPending}
      />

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
