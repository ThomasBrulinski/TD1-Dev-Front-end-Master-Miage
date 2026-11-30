import { useState, type FormEvent } from "react"
import { toast } from "@/components/ui/toast"
import {
  getUeErrorMessage,
  type NewUe,
  type Ue,
  type UeFields,
} from "../services/ueService"
import { useCreateUe, useUpdateUe } from "./useUeMutations"
import { useUes } from "./useUes"

type FormErrors = { numeroUe?: string; intitule?: string }

export function useUeForm(ue: Ue | null, onDone: () => void) {
  const create = useCreateUe()
  const update = useUpdateUe()
  const uesQuery = useUes()
  const mutation = ue ? update : create
  const [numeroUe, setNumeroUe] = useState(ue?.numeroUe ?? "")
  const [intitule, setIntitule] = useState(ue?.intitule ?? "")
  const [errors, setErrors] = useState<FormErrors>({})

  const isDirty =
    ue === null ||
    numeroUe.trim() !== ue.numeroUe ||
    intitule.trim() !== ue.intitule

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors: FormErrors = {}
    const normalizedNumero = numeroUe.trim()
    if (!normalizedNumero) {
      nextErrors.numeroUe = "Le numéro de l'UE est obligatoire."
    } else if (
      uesQuery.data?.some(
        (existing) => existing.id !== ue?.id && existing.numeroUe === normalizedNumero,
      )
    ) {
      nextErrors.numeroUe = "Ce numéro est déjà utilisé par une autre UE. Choisissez un numéro unique."
    }
    if (!intitule.trim()) nextErrors.intitule = "L'intitulé de l'UE est obligatoire."
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    if (ue && !isDirty) {
      onDone()
      return
    }

    const data: NewUe = {
      numeroUe: normalizedNumero,
      intitule: intitule.trim(),
    }
    const onSuccess = (saved: UeFields) => {
      toast.add({
        title: ue ? "UE modifiée" : "UE créée",
        description: `« ${saved.numeroUe} — ${saved.intitule} » a été ${ue ? "modifiée" : "créée"}.`,
        type: "success",
      })
      onDone()
    }

    if (ue) update.mutate({ id: ue.id, data }, { onSuccess })
    else create.mutate(data, { onSuccess })
  }

  return {
    isEdit: ue !== null,
    numeroUe,
    setNumeroUe,
    intitule,
    setIntitule,
    errors,
    isDirty,
    isPending: mutation.isPending,
    errorMessage: mutation.isError ? getUeErrorMessage(mutation.error) : null,
    handleSubmit,
  }
}
