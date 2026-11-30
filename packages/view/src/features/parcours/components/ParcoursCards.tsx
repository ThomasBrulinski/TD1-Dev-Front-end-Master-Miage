import { Badge } from "@/components/ui/badge"
import { formatDate } from "@/lib/collection/collection"
import type { Parcours } from "../services/parcoursService"
import { formatAnnee } from "../lib/parcoursLabels"

export function ParcoursCards({ parcours }: { parcours: Parcours[] }) {
  return (
    <ul className="divide-y">
      {parcours.map((item) => (
        <li
          key={item.id}
          className="flex items-center justify-between gap-3 px-4 py-3"
        >
          <div className="min-w-0">
            <p className="truncate font-medium">{item.nomParcours}</p>
            <p className="text-muted-foreground text-sm">
              Créé le {formatDate(item.created_at)}
            </p>
          </div>
          <Badge variant="secondary">{formatAnnee(item.anneeFormation)}</Badge>
        </li>
      ))}
    </ul>
  )
}
