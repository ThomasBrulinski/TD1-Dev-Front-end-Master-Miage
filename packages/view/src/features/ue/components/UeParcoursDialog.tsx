import { useMemo, useState } from "react"
import { Link } from "@tanstack/react-router"
import { Loader2, Search, X } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { FormDialog } from "@/components/data/FormDialog"
import { formatAnnee, type Parcours } from "@/features/parcours/api"
import { normalize } from "@/lib/collection/collection"
import { useSetUeParcours } from "../hooks/useUeMutations"
import type { Ue } from "../services/ueService"

/**
 * Attribution des parcours à une UE.
 *
 * Interface : une liste de cases à cocher, recherchable et groupée par année.
 * Stratégie d'API : **remplacement complet** (`PUT /ues/:id/parcours`). Cocher
 * trois parcours et en décocher un reste une seule requête, et l'état envoyé
 * est exactement celui que l'utilisateur voit — donc aucune incohérence
 * possible entre plusieurs appels partiellement réussis.
 */
export function UeParcoursDialog({
  ue,
  currentIds,
  parcoursList,
  open,
  onClose,
}: {
  ue: Ue
  currentIds: number[]
  parcoursList: Parcours[]
  open: boolean
  onClose: () => void
}) {
  const [selected, setSelected] = useState<Set<number>>(
    () => new Set(currentIds),
  )
  const [search, setSearch] = useState("")
  const mutation = useSetUeParcours(onClose)

  const isDirty =
    selected.size !== currentIds.length ||
    currentIds.some((id) => !selected.has(id))

  const groups = useMemo(() => {
    const needle = normalize(search)
    const visible = parcoursList.filter(
      (p) => needle === "" || normalize(p.nomParcours).includes(needle),
    )
    const byAnnee = new Map<number, Parcours[]>()
    for (const p of visible) {
      const list = byAnnee.get(p.anneeFormation) ?? []
      list.push(p)
      byAnnee.set(p.anneeFormation, list)
    }
    return [...byAnnee.entries()]
      .sort(([a], [b]) => a - b)
      .map(([annee, items]) => ({
        annee,
        items: items.sort((a, b) =>
          a.nomParcours.localeCompare(b.nomParcours, "fr"),
        ),
      }))
  }, [parcoursList, search])

  function toggle(id: number, checked: boolean) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (checked) next.add(id)
      else next.delete(id)
      return next
    })
  }

  const noParcoursAtAll = parcoursList.length === 0

  return (
    <FormDialog
      open={open}
      onOpenChange={(next) => !next && onClose()}
      isPending={mutation.isPending}
      title={`Parcours de ${ue.numeroUe}`}
      description={
        noParcoursAtAll
          ? undefined
          : `Cochez les parcours dans lesquels « ${ue.intitule} » est enseignée.`
      }
      className="sm:max-w-lg"
    >
      {noParcoursAtAll ? (
        <div className="grid gap-3 py-2 text-sm">
          <p className="font-medium">Aucun parcours n'existe encore.</p>
          <p className="text-muted-foreground">
            Une UE ne peut être attribuée qu'à un parcours existant : créez
            d'abord un parcours, puis revenez attribuer cette UE.
          </p>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Fermer
            </Button>
            <Link to="/parcours" className={buttonVariants()}>
              Aller aux parcours
            </Link>
          </DialogFooter>
        </div>
      ) : (
        <>
          <div className="relative">
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
            <Input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filtrer les parcours…"
              aria-label="Filtrer la liste des parcours"
              className="px-8 [&::-webkit-search-cancel-button]:hidden"
            />
            {search !== "" && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Effacer le filtre"
                className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5"
              >
                <X className="size-4" />
              </button>
            )}
          </div>

          <div className="max-h-72 overflow-y-auto rounded-lg border">
            {groups.length === 0 ? (
              <p className="text-muted-foreground px-3 py-6 text-center text-sm">
                Aucun parcours ne correspond à « {search} ».
              </p>
            ) : (
              groups.map((group) => (
                <fieldset key={group.annee} className="border-b last:border-b-0">
                  <legend className="sr-only">
                    Parcours de {formatAnnee(group.annee)}
                  </legend>
                  <p className="bg-muted/50 text-muted-foreground px-3 py-1.5 text-xs font-medium">
                    {formatAnnee(group.annee)}
                  </p>
                  {group.items.map((parcours) => (
                    <Label
                      key={parcours.id}
                      htmlFor={`parcours-${parcours.id}`}
                      className="hover:bg-muted/50 flex cursor-pointer items-center gap-3 px-3 py-2 text-sm font-normal"
                    >
                      <Checkbox
                        id={`parcours-${parcours.id}`}
                        checked={selected.has(parcours.id)}
                        onCheckedChange={(checked) =>
                          toggle(parcours.id, checked)
                        }
                        disabled={mutation.isPending}
                      />
                      <span className="min-w-0 flex-1 truncate">
                        {parcours.nomParcours}
                      </span>
                    </Label>
                  ))}
                </fieldset>
              ))
            )}
          </div>

          <p className="text-muted-foreground text-sm" aria-live="polite">
            {selected.size === 0 ? (
              "Aucun parcours sélectionné."
            ) : (
              <>
                <Badge variant="secondary">{selected.size}</Badge>{" "}
                {selected.size === 1
                  ? "parcours sélectionné."
                  : "parcours sélectionnés."}
              </>
            )}
          </p>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={mutation.isPending}
            >
              Annuler
            </Button>
            <Button
              type="button"
              disabled={mutation.isPending || !isDirty}
              onClick={() =>
                mutation.mutate({ ueId: ue.id, parcoursIds: [...selected] })
              }
            >
              {mutation.isPending && <Loader2 className="animate-spin" />}
              {mutation.isPending ? "Enregistrement…" : "Enregistrer"}
            </Button>
          </DialogFooter>
        </>
      )}
    </FormDialog>
  )
}
