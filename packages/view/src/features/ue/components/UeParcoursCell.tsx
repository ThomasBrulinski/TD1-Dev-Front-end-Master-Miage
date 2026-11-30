import { Loader2, Plus, X } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { formatAnnee } from "@/features/parcours/api"
import { useDetachUeParcours } from "../hooks/useUeMutations"
import type { UeParcoursEntry } from "../hooks/useUeParcours"
import type { Ue } from "../services/ueService"

const VISIBLE_BADGES = 2

/**
 * « Dans quels parcours cette UE est-elle enseignée ? » en un coup d'œil.
 *
 * Deux badges au maximum, puis un compteur « +N » cliquable : la ligne reste
 * lisible même avec dix parcours. Chaque badge porte un « × » qui déclenche le
 * retrait de ce seul parcours (opération unitaire), tandis que le compteur et
 * le bouton « Attribuer » ouvrent la modale de remplacement complet.
 */
export function UeParcoursCell({
  ue,
  entry,
  onManage,
}: {
  ue: Ue
  entry: UeParcoursEntry
  onManage: () => void
}) {
  const detach = useDetachUeParcours()

  if (entry.isPending) {
    return (
      <span className="bg-muted inline-block h-5 w-28 animate-pulse rounded-full" />
    )
  }

  if (entry.isError) {
    return (
      <button
        type="button"
        onClick={onManage}
        className="text-muted-foreground hover:text-foreground text-sm underline underline-offset-2"
      >
        Attributions indisponibles
      </button>
    )
  }

  if (entry.parcours.length === 0) {
    return (
      <button
        type="button"
        onClick={onManage}
        className="text-muted-foreground hover:border-foreground/40 hover:text-foreground inline-flex h-5 items-center gap-1 rounded-4xl border border-dashed px-2 text-xs"
      >
        <Plus className="size-3" />
        Attribuer
      </button>
    )
  }

  const shown = entry.parcours.slice(0, VISIBLE_BADGES)
  const hidden = entry.parcours.length - shown.length

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {shown.map((parcours) => {
        const isRemoving =
          detach.isPending && detach.variables?.parcoursId === parcours.id
        return (
          <Badge
            key={parcours.id}
            variant="secondary"
            className="max-w-48 gap-1 pr-1"
            title={`${parcours.nomParcours} · ${formatAnnee(parcours.anneeFormation)}`}
          >
            <span className="truncate">{parcours.nomParcours}</span>
            <button
              type="button"
              disabled={detach.isPending}
              onClick={() =>
                detach.mutate({
                  ueId: ue.id,
                  parcoursId: parcours.id,
                  label: parcours.nomParcours,
                })
              }
              aria-label={`Retirer ${ue.numeroUe} du parcours ${parcours.nomParcours}`}
              className="hover:text-foreground text-muted-foreground rounded-full disabled:opacity-50"
            >
              {isRemoving ? (
                <Loader2 className="size-3 animate-spin" />
              ) : (
                <X className="size-3" />
              )}
            </button>
          </Badge>
        )
      })}

      {hidden > 0 && (
        <button
          type="button"
          onClick={onManage}
          className="text-muted-foreground hover:text-foreground text-xs underline underline-offset-2"
          aria-label={`Voir les ${entry.parcours.length} parcours de ${ue.numeroUe}`}
        >
          +{hidden}
        </button>
      )}
    </div>
  )
}
