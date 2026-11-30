/**
 * API publique de la fonctionnalité « parcours ».
 *
 * Les autres fonctionnalités (la page UE, par exemple) importent uniquement
 * ce fichier : elles obtiennent le type, le hook de lecture et les clés de
 * cache, sans jamais dépendre des composants ni de l'organisation interne de
 * la page parcours.
 */
export type { Parcours } from "./services/parcoursService"
export { useParcours, parcoursKeys } from "./hooks/useParcours"
export { formatAnnee } from "./lib/parcoursLabels"
