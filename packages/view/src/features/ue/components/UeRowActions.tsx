import { Link2, Pencil, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { Ue } from "../services/ueService"

export function UeRowActions({
  ue,
  onEdit,
  onAssign,
  onDelete,
}: {
  ue: Ue
  onEdit: () => void
  onAssign: () => void
  onDelete: () => void
}) {
  return (
    <div className="flex items-center justify-end gap-1">
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={onAssign}
        aria-label={`Gérer les parcours de ${ue.numeroUe}`}
        title="Gérer les parcours"
      >
        <Link2 />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={onEdit}
        aria-label={`Modifier ${ue.numeroUe}`}
        title="Modifier"
      >
        <Pencil />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={onDelete}
        aria-label={`Supprimer ${ue.numeroUe}`}
        title="Supprimer"
        className="text-muted-foreground hover:text-destructive"
      >
        <Trash2 />
      </Button>
    </div>
  )
}
