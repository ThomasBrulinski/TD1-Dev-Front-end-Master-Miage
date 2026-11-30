import { Link2, Pencil, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { Ue } from "../services/ueService"

export type UeActions = {
  onEdit: (ue: Ue) => void
  onAssign: (ue: Ue) => void
  onDelete: (ue: Ue) => void
}

export function UeRowActions({
  ue,
  onEdit,
  onAssign,
  onDelete,
}: UeActions & { ue: Ue }) {
  return (
    <div className="flex items-center justify-end gap-1">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        title="Gérer les parcours"
        aria-label={`Gérer les parcours de ${ue.numeroUe}`}
        onClick={() => onAssign(ue)}
      >
        <Link2 />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        title="Modifier"
        aria-label={`Modifier ${ue.numeroUe}`}
        onClick={() => onEdit(ue)}
      >
        <Pencil />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        title="Supprimer"
        className="text-destructive hover:text-destructive"
        aria-label={`Supprimer ${ue.numeroUe}`}
        onClick={() => onDelete(ue)}
      >
        <Trash2 />
      </Button>
    </div>
  )
}
