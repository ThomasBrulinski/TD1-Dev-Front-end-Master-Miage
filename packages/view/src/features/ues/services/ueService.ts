import { apiFetch } from "@/lib/api"

export type ParcoursSummary = {
  id: number
  nomParcours: string
  anneeFormation: number
}

export type UeFields = {
  id: number
  numeroUe: string
  intitule: string
  created_at: string
}

/** Réponse existante de GET /api/ues/:id/parcours et du PUT d'attribution. */
export type UeWithParcours = UeFields & {
  enseigneeDans: ParcoursSummary[]
}

/** Modèle d'affichage : les associations sont chargées pour les lignes visibles. */
export type Ue = UeFields & {
  enseigneeDans: ParcoursSummary[]
  parcoursStatus?: "loading" | "error" | "loaded"
}

export type NewUe = {
  numeroUe: string
  intitule: string
}

export class UeApiError extends Error {
  status: number
  apiMessage: string

  constructor(message: string, status: number, apiMessage = "") {
    super(message)
    this.name = "UeApiError"
    this.status = status
    this.apiMessage = apiMessage
  }
}

async function assertOk(response: Response, fallback: string) {
  if (response.ok) return

  let apiMessage = ""
  try {
    const body = (await response.json()) as { error?: string }
    apiMessage = body.error ?? ""
  } catch {
    // Certaines réponses d'erreur peuvent ne pas contenir de JSON.
  }

  let message = fallback
  if (response.status === 404) {
    if (apiMessage.toLowerCase().includes("parcours not found")) {
      message = "Ce parcours n'existe plus côté serveur. Les données ont été resynchronisées."
    } else {
      message = "Cette UE ou ce parcours n'existe plus côté serveur. Les données ont été resynchronisées."
    }
  } else if (response.status === 409) {
    message = "Ce numéro d'UE est déjà utilisé. Choisissez un autre numéro."
  } else if (response.status === 400) {
    message = "Les données envoyées sont incomplètes ou invalides. Vérifiez votre saisie."
  }

  throw new UeApiError(message, response.status, apiMessage)
}

export function getUeErrorMessage(error: unknown): string {
  return error instanceof UeApiError
    ? error.message
    : "Impossible de joindre le serveur. Vérifiez qu'il est démarré."
}

/** GET /api/ues renvoie uniquement les champs de l'UE (contrat backend existant). */
export async function getUes(): Promise<UeFields[]> {
  const response = await apiFetch("/ues")
  await assertOk(response, "Impossible de charger les UE.")
  return response.json()
}

/** Charge les parcours associés à une seule UE via la route existante. */
export async function getUeParcours(ueId: number): Promise<UeWithParcours> {
  const response = await apiFetch(`/ues/${ueId}/parcours`)
  await assertOk(response, "Impossible de charger les parcours de cette UE.")
  return response.json()
}

export async function createUe(data: NewUe): Promise<UeFields> {
  const response = await apiFetch("/ues", {
    method: "POST",
    body: JSON.stringify(data),
  })
  await assertOk(response, "L'UE n'a pas pu être créée.")
  const body = (await response.json()) as { ue: UeFields }
  return body.ue
}

export async function updateUe(
  id: number,
  data: NewUe,
): Promise<UeFields> {
  const response = await apiFetch(`/ues/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  })
  await assertOk(
    response,
    "L'UE n'a pas pu être modifiée. Vérifiez notamment que son numéro n'est pas déjà utilisé, puis réessayez.",
  )
  const body = (await response.json()) as { ue: UeFields }
  return body.ue
}

export async function deleteUe(id: number): Promise<void> {
  const response = await apiFetch(`/ues/${id}`, { method: "DELETE" })
  await assertOk(response, "L'UE n'a pas pu être supprimée.")
}

/** Remplace l'ensemble des attributions par le PUT fourni par le backend existant. */
export async function replaceUeParcours(
  ueId: number,
  parcoursIds: number[],
): Promise<UeWithParcours> {
  const response = await apiFetch(`/ues/${ueId}/parcours`, {
    method: "PUT",
    body: JSON.stringify({ parcoursIds }),
  })
  await assertOk(response, "Les parcours de cette UE n'ont pas pu être modifiés.")
  const body = (await response.json()) as { ue: UeWithParcours }
  return body.ue
}
