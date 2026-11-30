import { apiRequest } from "@/lib/api"

export type Ue = {
  id: number
  numeroUe: string
  intitule: string
  created_at: string
}

export type UePayload = {
  numeroUe: string
  intitule: string
}

/** Réponse du backend pour `/ues/:id/parcours`. */
type UeWithParcours = Ue & {
  enseigneeDans: Array<{
    id: number
    nomParcours: string
    anneeFormation: number
  }>
}

export function getUes(): Promise<Ue[]> {
  return apiRequest<Ue[]>("/ues", {
    fallbackMessage: "Impossible de charger les UE.",
  })
}

export async function createUe(payload: UePayload): Promise<Ue> {
  const data = await apiRequest<{ ue: Ue }>("/ues", {
    method: "POST",
    json: payload,
    fallbackMessage: "L'UE n'a pas pu être créée.",
  })
  return data.ue
}

export async function updateUe(
  id: number,
  payload: UePayload,
): Promise<Ue> {
  const data = await apiRequest<{ ue: Ue }>(`/ues/${id}`, {
    method: "PUT",
    json: payload,
    fallbackMessage: "L'UE n'a pas pu être modifiée.",
  })
  return data.ue
}

export async function deleteUe(id: number): Promise<void> {
  await apiRequest<{ message: string }>(`/ues/${id}`, {
    method: "DELETE",
    fallbackMessage: "L'UE n'a pas pu être supprimée.",
  })
}

/**
 * On ne conserve que les **identifiants** des parcours d'une UE : les noms et
 * les années sont lus dans la liste des parcours, seule source de vérité.
 * Conséquence directe : un parcours renommé s'affiche immédiatement à jour, et
 * un parcours supprimé disparaît sans « parcours fantôme » en cache.
 */
export async function getUeParcoursIds(ueId: number): Promise<number[]> {
  const data = await apiRequest<UeWithParcours>(`/ues/${ueId}/parcours`, {
    fallbackMessage: "Impossible de charger les parcours de cette UE.",
  })
  return data.enseigneeDans.map((p) => p.id)
}

/**
 * Stratégie « remplacement complet » : l'état coché dans la modale devient
 * l'état du serveur, en une requête et une transaction côté backend.
 */
export async function setUeParcours(
  ueId: number,
  parcoursIds: number[],
): Promise<number[]> {
  const data = await apiRequest<{ ue: UeWithParcours }>(
    `/ues/${ueId}/parcours`,
    {
      method: "PUT",
      json: { parcoursIds },
      fallbackMessage: "Les attributions n'ont pas pu être enregistrées.",
    },
  )
  return data.ue.enseigneeDans.map((p) => p.id)
}

/**
 * Opération unitaire : utilisée par le retrait direct d'un badge dans la
 * liste, où l'utilisateur ne fait qu'un seul changement.
 */
export async function detachUeFromParcours(
  ueId: number,
  parcoursId: number,
): Promise<void> {
  await apiRequest<{ message: string }>(`/ues/${ueId}/parcours/${parcoursId}`, {
    method: "DELETE",
    fallbackMessage: "L'UE n'a pas pu être retirée de ce parcours.",
  })
}
