import { apiRequest } from "@/lib/api"

export type Parcours = {
  id: number
  nomParcours: string
  anneeFormation: number
  created_at: string
}

export type NewParcours = {
  nomParcours: string
  anneeFormation: number
}

/** Message lisible pour un parcours disparu côté serveur. */
const GONE =
  "Ce parcours n'existe plus : il a peut-être été supprimé par un autre gestionnaire."

export function getParcours(): Promise<Parcours[]> {
  return apiRequest<Parcours[]>("/parcours", {
    fallbackMessage: "Impossible de charger les parcours.",
  })
}

export async function createParcours(parcours: NewParcours): Promise<Parcours> {
  const data = await apiRequest<{ parcours: Parcours }>("/parcours", {
    method: "POST",
    json: parcours,
    fallbackMessage: "Le parcours n'a pas pu être créé.",
  })
  return data.parcours
}

export async function updateParcours(
  id: number,
  data: NewParcours,
): Promise<Parcours> {
  const body = await apiRequest<{ parcours: Parcours }>(`/parcours/${id}`, {
    method: "PUT",
    json: data,
    fallbackMessage: "Le parcours n'a pas pu être modifié.",
    notFoundMessage: GONE,
  })
  return body.parcours
}

export async function deleteParcours(id: number): Promise<void> {
  await apiRequest<{ message: string }>(`/parcours/${id}`, {
    method: "DELETE",
    fallbackMessage: "Le parcours n'a pas pu être supprimé.",
    notFoundMessage: GONE,
  })
}
