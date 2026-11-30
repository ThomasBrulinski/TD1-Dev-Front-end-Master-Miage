import { Badge } from "@/components/ui/badge"
import { DataTable, type DataColumn } from "@/components/shared/DataTable"
import { formatDate } from "@/lib/collection/collection"
import type { Parcours } from "../services/parcoursService"
import { formatAnnee } from "../lib/parcoursLabels"
import type { ParcoursQuery, ParcoursSortKey } from "../lib/parcoursQuery"
import { ParcoursRowActions, type ParcoursActions } from "./ParcoursRowActions"

type ParcoursTableProps = ParcoursActions & {
  parcours: Parcours[]
  query: Pick<ParcoursQuery, "sort" | "dir">
  onSort: (sort: ParcoursSortKey) => void
}

/** La table n'est qu'une description de colonnes : le rendu vient de DataTable. */
export function ParcoursTable({
  parcours,
  query,
  onSort,
  onEdit,
  onDelete,
}: ParcoursTableProps) {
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
      cell: (p) => (
        <Badge variant="secondary">{formatAnnee(p.anneeFormation)}</Badge>
      ),
    },
    {
      id: "date",
      header: "Créé le",
      sortKey: "date",
      cell: (p) => formatDate(p.created_at),
      className: "text-muted-foreground whitespace-nowrap",
    },
    {
      id: "actions",
      header: "Actions",
      srOnlyHeader: true,
      headClassName: "w-28",
      className: "text-right",
      cell: (p) => (
        <ParcoursRowActions parcours={p} onEdit={onEdit} onDelete={onDelete} />
      ),
    },
  ]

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
