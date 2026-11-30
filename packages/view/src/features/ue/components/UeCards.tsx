import { formatDate } from "@/lib/collection/collection"
import type { UeParcoursIndex } from "../hooks/useUeParcours"
import type { Ue } from "../services/ueService"
import { UeParcoursCell } from "./UeParcoursCell"
import { UeRowActions } from "./UeRowActions"

/** Même contenu que le tableau, empilé, pour les petits écrans. */
export function UeCards({
  ues,
  parcoursIndex,
  onEdit,
  onAssign,
  onDelete,
}: {
  ues: Ue[]
  parcoursIndex: UeParcoursIndex
  onEdit: (ue: Ue) => void
  onAssign: (ue: Ue) => void
  onDelete: (ue: Ue) => void
}) {
  return (
    <ul className="divide-y">
      {ues.map((ue) => (
        <li key={ue.id} className="grid gap-2 px-4 py-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-muted-foreground font-mono text-xs">
                {ue.numeroUe}
              </p>
              <p className="font-medium">{ue.intitule}</p>
            </div>
            <UeRowActions
              ue={ue}
              onEdit={() => onEdit(ue)}
              onAssign={() => onAssign(ue)}
              onDelete={() => onDelete(ue)}
            />
          </div>
          <UeParcoursCell
            ue={ue}
            entry={parcoursIndex.get(ue.id)}
            onManage={() => onAssign(ue)}
          />
          <p className="text-muted-foreground text-xs">
            Créée le {formatDate(ue.created_at)}
          </p>
        </li>
      ))}
    </ul>
  )
}
