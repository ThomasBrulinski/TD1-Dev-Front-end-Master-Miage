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
