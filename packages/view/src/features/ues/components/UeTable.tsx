import { BookOpenCheck, Pencil, Trash2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { Ue } from "../services/ueService"

type Props = {
  ues: Ue[]
  onEdit: (ue: Ue) => void
  onDelete: (ue: Ue) => void
  onManageParcours: (ue: Ue) => void
  onRetryParcours: (ueId: number) => void
}

export function UeTable({
  ues,
  onEdit,
  onDelete,
  onManageParcours,
  onRetryParcours,
}: Props) {
  return (
    <Table>
      <TableHeader className="bg-accent">
        <TableRow>
          <TableHead className="px-6 py-3">Unité d'enseignement</TableHead>
          <TableHead className="px-6 py-3">Parcours d'enseignement</TableHead>
          <TableHead className="w-36 px-6 py-3 text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {ues.map((ue) => {
          const visibleParcours = ue.enseigneeDans.slice(0, 3)
          const remaining = ue.enseigneeDans.length - visibleParcours.length

          return (
            <TableRow key={ue.id}>
              <TableCell className="max-w-[24rem] px-6 py-3">
                <p className="font-mono text-sm font-semibold text-foreground">{ue.numeroUe}</p>
                <p className="mt-0.5 truncate text-sm text-muted-foreground" title={ue.intitule}>
                  {ue.intitule}
                </p>
              </TableCell>
              <TableCell className="px-6 py-3">
                {ue.parcoursStatus === "loading" ? (
                  <span className="text-sm text-muted-foreground" role="status">Chargement des parcours…</span>
                ) : ue.parcoursStatus === "error" ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm text-destructive">Parcours indisponibles</span>
                    <Button size="xs" variant="outline" onClick={() => onRetryParcours(ue.id)}>
                      Réessayer
                    </Button>
                  </div>
                ) : ue.enseigneeDans.length > 0 ? (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {visibleParcours.map((parcours) => (
                      <Badge key={parcours.id} className="max-w-56 truncate" variant="secondary" title={`${parcours.nomParcours} · M${parcours.anneeFormation}`}>
                        {parcours.nomParcours} · M{parcours.anneeFormation}
                      </Badge>
                    ))}
                    {remaining > 0 && (
                      <Badge variant="outline" title={ue.enseigneeDans.slice(3).map((p) => p.nomParcours).join(", ")}>
                        +{remaining}
                      </Badge>
                    )}
                  </div>
                ) : (
                  <span className="text-sm text-muted-foreground">Aucun parcours attribué</span>
                )}
              </TableCell>
              <TableCell className="px-4 py-2">
                <div className="flex justify-end gap-1">
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={`Gérer les parcours de ${ue.numeroUe}`}
                    title="Gérer les parcours"
                    onClick={() => onManageParcours(ue)}
                  >
                    <BookOpenCheck />
                  </Button>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={`Modifier ${ue.numeroUe}`}
                    title="Modifier"
                    onClick={() => onEdit(ue)}
                  >
                    <Pencil />
                  </Button>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={`Supprimer ${ue.numeroUe}`}
                    title="Supprimer"
                    onClick={() => onDelete(ue)}
                  >
                    <Trash2 className="text-destructive" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
