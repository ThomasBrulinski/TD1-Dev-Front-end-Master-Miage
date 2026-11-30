/**
 * API publique de la fonctionnalité « parcours ».
 *
 * Les autres fonctionnalités (la page UE, par exemple) importent uniquement
 * ce fichier : elles obtiennent le type et le hook de lecture, sans jamais
 * dépendre des composants ni de l'organisation interne de la page parcours.
 * Les clés de cache, elles, vivent dans `lib/queryKeys` : ce sont un contrat
 * partagé, pas un détail de feature.
 */
export type { Parcours } from "./services/parcoursService"
export { useParcours } from "./hooks/useParcours"
export { formatAnnee } from "./lib/parcoursLabels"
