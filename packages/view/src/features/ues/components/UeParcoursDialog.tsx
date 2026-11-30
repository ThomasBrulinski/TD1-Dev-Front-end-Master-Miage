import { useMemo, useState } from "react"
import { useIsMutating } from "@tanstack/react-query"
import { CircleAlert, Loader2, Search } from "lucide-react"
import { Link } from "@tanstack/react-router"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"
import { useParcours } from "@/features/parcours/hooks/useParcours"
import { UE_MUTATION_KEY, useReplaceUeParcours } from "../hooks/useUeMutations"
import { useUeParcours } from "../hooks/useUes"
import { getUeErrorMessage, UeApiError, type Ue } from "../services/ueService"

type Props = {
  open: boolean
  ue: Ue | null
  onClose: () => void
}

function UeParcoursContent({ ue, open, onClose }: Pick<Props, "ue" | "open" | "onClose">) {
  const parcoursQuery = useParcours(open)
  const ueParcoursQuery = useUeParcours(ue?.id, open)
  const mutation = useReplaceUeParcours()
  const [selectedOverride, setSelectedOverride] = useState<number[] | null>(null)
  const [search, setSearch] = useState("")


  const parcours = parcoursQuery.data ?? []
  const currentIds = ueParcoursQuery.data?.enseigneeDans.map((p) => p.id) ?? []
  const selectedIds = selectedOverride ?? currentIds
  const filtered = useMemo(() => {
    const needle = search.trim().toLocaleLowerCase("fr")
    return parcours.filter((p) =>
      `${p.nomParcours} M${p.anneeFormation}`.toLocaleLowerCase("fr").includes(needle),
    )
  }, [parcours, search])

  function toggle(parcoursId: number, checked: boolean) {
    setSelectedOverride((current) => {
      const selection = current ?? currentIds
      return checked
        ? Array.from(new Set([...selection, parcoursId]))
        : selection.filter((id) => id !== parcoursId)
    })
  }

  function save() {
    if (!ue || !ueParcoursQuery.isSuccess) return
    mutation.mutate(
      { ueId: ue.id, parcoursIds: selectedIds },
      {
        onSuccess: (updated) => {
          toast.add({
            title: "Attributions mises à jour",
            description: `${updated.numeroUe} est maintenant attribuée à ${updated.enseigneeDans.length} parcours.`,
            type: "success",
          })
          onClose()
        },
        onError: (error) => {
          if (error instanceof UeApiError && error.status === 404) {
            toast.add({
              title: "Sélection actualisée",
              description: "L'UE ou un parcours a été supprimé entre-temps. Les données ont été resynchronisées ; rouvrez l'attribution pour réessayer.",
              type: "warning",
            })
            onClose()
          }
        },
      },
    )
  }

  const isDirty =
    currentIds.length !== selectedIds.length ||
    currentIds.some((id) => !selectedIds.includes(id))

  return (
    <>
      <DialogHeader>
        <DialogTitle>Parcours de l'UE</DialogTitle>
        <DialogDescription>
          {ue && (
            <>
              Choisissez les parcours dans lesquels <strong>{ue.numeroUe} — {ue.intitule}</strong>
              {" "}est enseignée. Les changements sont enregistrés ensemble.
            </>
          )}
        </DialogDescription>
      </DialogHeader>

      {(ueParcoursQuery.isPending || ueParcoursQuery.isFetching) && (
        <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground" role="status">
          <Loader2 className="size-4 animate-spin" /> Chargement des attributions…
        </div>
      )}

      {ueParcoursQuery.isError && (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>Impossible de charger les attributions.</AlertTitle>
          <AlertDescription className="flex items-center justify-between gap-3">
            {getUeErrorMessage(ueParcoursQuery.error)}
            <Button size="sm" variant="outline" onClick={() => ueParcoursQuery.refetch()} disabled={ueParcoursQuery.isRefetching}>
              Réessayer
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {parcoursQuery.isPending && (
        <div className="flex items-center gap-2 py-2 text-sm text-muted-foreground" role="status">
          <Loader2 className="size-4 animate-spin" /> Chargement des parcours disponibles…
        </div>
      )}

      {parcoursQuery.isError && (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>Impossible de charger les parcours.</AlertTitle>
          <AlertDescription className="flex items-center justify-between gap-3">
            Vérifiez la connexion au serveur.
            <Button size="sm" variant="outline" onClick={() => parcoursQuery.refetch()} disabled={parcoursQuery.isRefetching}>
              Réessayer
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {parcoursQuery.isSuccess && parcours.length === 0 && ueParcoursQuery.isSuccess && (
        <div className="rounded-lg border border-dashed p-5 text-center">
          <p className="font-medium">Aucun parcours disponible</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Créez d'abord un parcours avant de pouvoir attribuer cette UE.
          </p>
          <Link to="/parcours" className="mt-3 inline-flex h-8 items-center justify-center rounded-lg border px-3 text-sm font-medium hover:bg-muted">
            Ouvrir les parcours
          </Link>
        </div>
      )}

      {parcours.length > 0 && parcoursQuery.isSuccess && ueParcoursQuery.isSuccess && !ueParcoursQuery.isFetching && (
        <>
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium">{selectedIds.length} parcours sélectionné{selectedIds.length > 1 ? "s" : ""}</p>
            <Badge variant="secondary">{parcours.length} disponibles</Badge>
          </div>
          <div className="relative">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              aria-label="Filtrer les parcours"
              placeholder="Filtrer par nom ou année…"
              className="pl-9"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              disabled={mutation.isPending}
            />
          </div>
          <div className="max-h-72 overflow-y-auto rounded-lg border" role="group" aria-label="Liste des parcours">
            {filtered.length > 0 ? (
              filtered.map((item) => (
                <label
                  key={item.id}
                  className="flex cursor-pointer items-center gap-3 border-b px-3 py-3 last:border-b-0 hover:bg-muted/50 has-[:checked]:bg-accent/70"
                >
                  <input
                    type="checkbox"
                    className="size-4 accent-primary"
                    checked={selectedIds.includes(item.id)}
                    onChange={(event) => toggle(item.id, event.target.checked)}
                    disabled={mutation.isPending}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{item.nomParcours}</span>
                    <span className="block text-xs text-muted-foreground">M{item.anneeFormation}</span>
                  </span>
                  {currentIds.includes(item.id) && (
                    <Badge variant="outline">Déjà attribué</Badge>
                  )}
                </label>
              ))
            ) : (
              <p className="px-3 py-6 text-center text-sm text-muted-foreground">Aucun parcours correspondant.</p>
            )}
          </div>
        </>
      )}

      {mutation.isError && (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>L'attribution a échoué.</AlertTitle>
          <AlertDescription>{getUeErrorMessage(mutation.error)} Vérifiez les données puis réessayez.</AlertDescription>
        </Alert>
      )}

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose} disabled={mutation.isPending}>
          Annuler
        </Button>
        <Button
          type="button"
          onClick={save}
          disabled={mutation.isPending || ueParcoursQuery.isFetching || !isDirty || !ueParcoursQuery.isSuccess || parcours.length === 0 || !parcoursQuery.isSuccess}
        >
          {mutation.isPending && <Loader2 className="animate-spin" />}
          {mutation.isPending ? "Enregistrement…" : mutation.isError ? "Réessayer" : "Enregistrer les attributions"}
        </Button>
      </DialogFooter>
    </>
  )
}

export function UeParcoursDialog({ open, ue, onClose }: Props) {
  const isSaving = useIsMutating({ mutationKey: UE_MUTATION_KEY }) > 0

  return (
    <Dialog open={open} onOpenChange={(next) => {
      if (!next && !isSaving) onClose()
    }}>
      <DialogContent className="sm:max-w-lg" showCloseButton={!isSaving}>
        <UeParcoursContent key={`${ue?.id ?? "none"}-${open}`} ue={ue} open={open} onClose={onClose} />
      </DialogContent>
    </Dialog>
  )
}
