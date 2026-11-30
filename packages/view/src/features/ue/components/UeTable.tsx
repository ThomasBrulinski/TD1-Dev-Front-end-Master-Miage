import { DataTable, type DataColumn } from "@/components/data/DataTable"
import { formatDate } from "@/lib/collection/collection"
import type { UeParcoursIndex } from "../hooks/useUeParcours"
import type { UeSortKey } from "../lib/ueQuery"
import type { Ue } from "../services/ueService"
import { UeParcoursCell } from "./UeParcoursCell"
import { UeRowActions } from "./UeRowActions"

type UeTableProps = {
  ues: Ue[]
  query: { sort: UeSortKey; dir: "asc" | "desc" }
  onSort: (sort: UeSortKey) => void
  parcoursIndex: UeParcoursIndex
  onEdit: (ue: Ue) => void
  onAssign: (ue: Ue) => void
  onDelete: (ue: Ue) => void
}

export function UeTable({
  ues,
  query,
  onSort,
  parcoursIndex,
  onEdit,
  onAssign,
  onDelete,
}: UeTableProps) {
  // Les colonnes dépendent des callbacks de la page : elles sont décrites ici,
  // le rendu (tri, en-têtes, aria-sort) reste dans DataTable.
  const columns: Array<DataColumn<Ue, UeSortKey>> = [
    {
      id: "numero",
      header: "Numéro",
      sortKey: "numero",
      cell: (ue) => <span className="font-mono text-xs">{ue.numeroUe}</span>,
      headClassName: "w-40",
    },
    {
      id: "intitule",
      header: "Intitulé",
      sortKey: "intitule",
      cell: (ue) => ue.intitule,
      className: "font-medium",
    },
    {
      id: "parcours",
      header: "Enseignée dans",
      cell: (ue) => (
        <UeParcoursCell
          ue={ue}
          entry={parcoursIndex.get(ue.id)}
          onManage={() => onAssign(ue)}
        />
      ),
    },
    {
      id: "date",
      header: "Créée le",
      sortKey: "date",
      cell: (ue) => formatDate(ue.created_at),
      className: "text-muted-foreground whitespace-nowrap",
    },
    {
      id: "actions",
      header: "Actions",
      srOnlyHeader: true,
      headClassName: "w-32",
      className: "text-right",
      cell: (ue) => (
        <UeRowActions
          ue={ue}
          onEdit={() => onEdit(ue)}
          onAssign={() => onAssign(ue)}
          onDelete={() => onDelete(ue)}
        />
      ),
    },
  ]

  return (
    <DataTable
      items={ues}
      columns={columns}
      rowKey={(ue) => ue.id}
      query={query}
      onSort={onSort}
      caption="Liste des unités d'enseignement et de leurs parcours"
    />
  )
}
