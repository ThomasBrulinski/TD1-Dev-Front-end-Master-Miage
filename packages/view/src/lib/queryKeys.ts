/**
 * Registre des clés de cache, partagé par toutes les fonctionnalités.
 *
 * Les clés sont hiérarchiques : une mutation peut invalider la liste seule,
 * un élément seul, ou uniquement ses relations.
 *
 *   ["parcours", "list"]              ["ues", "list"]
 *   ["parcours", "detail", 3]         ["ues", "detail", 7]
 *   ["parcours", "detail", 3, "ues"]  ["ues", "detail", 7, "parcours"]
 *
 * Pourquoi ici et pas dans chaque `features/<entité>/` : parcours et UE sont
 * liés, donc chacun doit pouvoir invalider les données de l'autre (supprimer
 * un parcours périme les attributions des UE, et inversement). Garder les clés
 * dans les features créerait une dépendance circulaire entre elles. Les clés
 * sont un contrat partagé, pas un détail interne.
 */
export const parcoursKeys = {
  all: ["parcours"] as const,
  list: () => [...parcoursKeys.all, "list"] as const,
  details: () => [...parcoursKeys.all, "detail"] as const,
  detail: (id: number) => [...parcoursKeys.details(), id] as const,
  /** UE enseignées dans ce parcours. */
  ues: (id: number) => [...parcoursKeys.detail(id), "ues"] as const,
}

export const ueKeys = {
  all: ["ues"] as const,
  list: () => [...ueKeys.all, "list"] as const,
  details: () => [...ueKeys.all, "detail"] as const,
  detail: (id: number) => [...ueKeys.details(), id] as const,
  /** Parcours dans lesquels cette UE est enseignée. */
  parcours: (id: number) => [...ueKeys.detail(id), "parcours"] as const,
}
