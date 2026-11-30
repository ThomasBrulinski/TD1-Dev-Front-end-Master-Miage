import { Badge } from "@/components/ui/badge"
import { DataTable, type DataColumn } from "@/components/data/DataTable"
import { formatDate } from "@/lib/collection/collection"
import type { Parcours } from "../services/parcoursService"
import { formatAnnee } from "../lib/parcoursLabels"
import type { ParcoursQuery, ParcoursSortKey } from "../lib/parcoursQuery"

/** La table n'est plus qu'une description de colonnes : le rendu vient de DataTable. */
const columns: Array<DataColumn<Parcours, ParcoursSortKey>> = [
  {
    id: "nom",
    header: "Nom du parcours",
    sortKey: "nom",
    cell: (p) => p.nomParcours,
    className: "font-medium",
  },
  {
    id: "annee",
    header: "Année",
    sortKey: "annee",
    cell: (p) => <Badge variant="secondary">{formatAnnee(p.anneeFormation)}</Badge>,
  },
  {
    id: "date",
    header: "Créé le",
    sortKey: "date",
    cell: (p) => formatDate(p.created_at),
    className: "text-muted-foreground",
  },
]

export function ParcoursTable({
  parcours,
  query,
  onSort,
}: {
  parcours: Parcours[]
  query: Pick<ParcoursQuery, "sort" | "dir">
  onSort: (sort: ParcoursSortKey) => void
}) {
  return (
    <DataTable
      items={parcours}
      columns={columns}
      rowKey={(p) => p.id}
      query={query}
      onSort={onSort}
      caption="Liste des parcours de formation"
    />
  )
}
