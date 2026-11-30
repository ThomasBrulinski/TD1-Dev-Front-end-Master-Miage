import { useState, type FormEvent } from "react"
import { ApiError } from "@/lib/api"
import type { Ue } from "../services/ueService"
import { useCreateUe, useUpdateUe } from "./useUeMutations"
import {
  normalizeUePayload,
  validateUe,
  type UeFieldErrors,
} from "../lib/ueValidation"

const CONFLICT_MESSAGE =
  "Ce numéro est déjà utilisé par une autre UE. Choisissez-en un autre."

/**
 * Formulaire unique création / modification : `ue` à `null` = création.
 *
 * Le 409 du serveur (numéro déjà pris) est transformé en erreur de champ, et
 * la saisie n'est jamais réinitialisée : l'utilisateur corrige le numéro et
 * renvoie, sans rien perdre.
 */
export function useUeForm(ue: Ue | null, onDone: () => void) {
  const isEdit = ue !== null
  const [numeroUe, setNumeroUe] = useState(ue?.numeroUe ?? "")
  const [intitule, setIntitule] = useState(ue?.intitule ?? "")
  const [errors, setErrors] = useState<UeFieldErrors>({})

  const create = useCreateUe(onDone)
  const update = useUpdateUe(onDone)
  const mutation = isEdit ? update : create

  const isConflict =
    mutation.error instanceof ApiError && mutation.error.isConflict

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const payload = normalizeUePayload({ numeroUe, intitule })
    const nextErrors = validateUe(payload)
    setErrors(nextErrors)
    if (nextErrors.numeroUe || nextErrors.intitule) return

    if (isEdit) {
      update.mutate({ id: ue.id, payload })
    } else {
      create.mutate(payload)
    }
  }

  /** Modifier le numéro efface le conflit : le message ne doit pas « coller ». */
  function changeNumeroUe(value: string) {
    setNumeroUe(value)
    if (isConflict) mutation.reset()
    if (errors.numeroUe) setErrors((prev) => ({ ...prev, numeroUe: undefined }))
  }

  function changeIntitule(value: string) {
    setIntitule(value)
    if (errors.intitule) setErrors((prev) => ({ ...prev, intitule: undefined }))
  }

  return {
    isEdit,
    numeroUe,
    intitule,
    setNumeroUe: changeNumeroUe,
    setIntitule: changeIntitule,
    fieldErrors: {
      numeroUe: errors.numeroUe ?? (isConflict ? CONFLICT_MESSAGE : undefined),
      intitule: errors.intitule,
    } satisfies UeFieldErrors,
    /** Le conflit est affiché sur le champ, pas en bandeau d'erreur. */
    submitError: isConflict ? null : mutation.error,
    isPending: mutation.isPending,
    handleSubmit,
  }
}
