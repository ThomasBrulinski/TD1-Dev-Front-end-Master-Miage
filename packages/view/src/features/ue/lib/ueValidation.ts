import type { UePayload } from "../services/ueService"

export type UeFieldErrors = {
  numeroUe?: string
  intitule?: string
}

/** Format attendu, affiché en indication sous le champ. */
export const NUMERO_UE_HINT = "Sans espace, par exemple UE-ASIW-01."

const NUMERO_MAX_LENGTH = 32
const INTITULE_MAX_LENGTH = 120

/**
 * Validation côté frontend, avant tout appel réseau : les deux champs sont
 * obligatoires, et le numéro doit rester un identifiant (pas d'espace).
 * L'unicité, elle, ne peut être tranchée que par le serveur (409).
 */
export function validateUe({ numeroUe, intitule }: UePayload): UeFieldErrors {
  const errors: UeFieldErrors = {}

  if (numeroUe.trim() === "") {
    errors.numeroUe = "Le numéro de l'UE est obligatoire."
  } else if (/\s/.test(numeroUe.trim())) {
    errors.numeroUe = `Le numéro ne doit pas contenir d'espace. ${NUMERO_UE_HINT}`
  } else if (numeroUe.trim().length > NUMERO_MAX_LENGTH) {
    errors.numeroUe = `Le numéro ne doit pas dépasser ${NUMERO_MAX_LENGTH} caractères.`
  }

  if (intitule.trim() === "") {
    errors.intitule = "L'intitulé de l'UE est obligatoire."
  } else if (intitule.trim().length > INTITULE_MAX_LENGTH) {
    errors.intitule = `L'intitulé ne doit pas dépasser ${INTITULE_MAX_LENGTH} caractères.`
  }

  return errors
}

/** Les numéros d'UE sont des identifiants : on les normalise en majuscules. */
export function normalizeUePayload({ numeroUe, intitule }: UePayload): UePayload {
  return {
    numeroUe: numeroUe.trim().toUpperCase(),
    intitule: intitule.trim(),
  }
}
