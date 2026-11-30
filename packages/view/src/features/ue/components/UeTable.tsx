import { DataTable, type DataColumn } from "@/components/shared/DataTable"
import { formatDate } from "@/lib/collection/collection"
import type { UeParcoursIndex } from "../hooks/useUeParcours"
import type { UeQuery, UeSortKey } from "../lib/ueQuery"
import type { Ue } from "../services/ueService"
import { UeParcoursCell } from "./UeParcoursCell"
import { UeRowActions, type UeActions } from "./UeRowActions"

type UeTableProps = UeActions & {
  ues: Ue[]
  query: Pick<UeQuery, "sort" | "dir">
  onSort: (sort: UeSortKey) => void
  parcoursIndex: UeParcoursIndex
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
      headClassName: "w-36",
      className: "text-right",
      cell: (ue) => (
        <UeRowActions
          ue={ue}
          onEdit={onEdit}
          onAssign={onAssign}
          onDelete={onDelete}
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
