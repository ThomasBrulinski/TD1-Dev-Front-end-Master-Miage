import { useMemo, useState } from "react"
import { BookMarked, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, PageContainer, PageHeader } from "@/components/layout/Page"
import { DataPagination } from "@/components/data/DataPagination"
import {
  ListEmpty,
  ListError,
  ListLoading,
  ListNoResults,
} from "@/components/data/ListStates"
import { UeCards } from "./components/UeCards"
import { UeDeleteDialog } from "./components/UeDeleteDialog"
import { UeFormDialog } from "./components/UeFormDialog"
import { UeParcoursDialog } from "./components/UeParcoursDialog"
import { UeTable } from "./components/UeTable"
import { UeToolbar } from "./components/UeToolbar"
import { useUeExplorer } from "./hooks/useUeExplorer"
import { useUeParcours } from "./hooks/useUeParcours"
import { useUes } from "./hooks/useUes"
import type { Ue } from "./services/ueService"

const EMPTY: never[] = []

/**
 * Une seule information d'état d'édition, détenue par la page : quelle UE est
 * en cours de création, de modification, d'attribution ou de suppression.
 * Les modales sont contrôlées et ne savent rien du reste de la liste.
 */
type Dialog =
  | { kind: "create" }
  | { kind: "edit"; ue: Ue }
  | { kind: "assign"; ue: Ue }
  | { kind: "delete"; ue: Ue }
  | null

export function UePage() {
  const { data, isPending, isError, isRefetching, refetch } = useUes()
  const explorer = useUeExplorer(data ?? EMPTY)
  const { query, result } = explorer
  const [dialog, setDialog] = useState<Dialog>(null)

  // On ne charge les attributions que des UE réellement affichées.
  const visibleIds = useMemo(
    () => result.items.map((ue) => ue.id),
    [result.items],
  )
  const parcoursIndex = useUeParcours(visibleIds)

  const hasData = !isPending && !isError
  const isListEmpty = hasData && result.totalAll === 0
  const noResults = hasData && !isListEmpty && result.totalFiltered === 0
  const close = () => setDialog(null)

  return (
    <PageContainer>
      <PageHeader
        title="Unités d'enseignement"
        description="Créez les UE et indiquez dans quels parcours elles sont enseignées."
        actions={
          <Button type="button" onClick={() => setDialog({ kind: "create" })}>
            <Plus />
            Nouvelle UE
          </Button>
        }
      />

      <Card className="overflow-hidden p-0">
        {hasData && !isListEmpty && (
          <UeToolbar
            query={query}
            hasCriteria={explorer.hasCriteria}
            onSearch={explorer.setQ}
            onSort={explorer.setSort}
            onReset={explorer.resetCriteria}
          />
        )}

        {isPending && <ListLoading label="Chargement des UE" />}
        {isError && (
          <ListError
            title="Impossible de charger les UE."
            onRetry={() => refetch()}
            isRetrying={isRefetching}
          />
        )}
        {isListEmpty && (
          <ListEmpty
            icon={<BookMarked className="size-8" />}
            title="Aucune UE pour le moment."
            description="Créez une première unité d'enseignement, puis attribuez-la à un ou plusieurs parcours."
            action={
              <Button
                type="button"
                variant="outline"
                className="mt-2"
                onClick={() => setDialog({ kind: "create" })}
              >
                <Plus />
                Créer une UE
              </Button>
            }
          />
        )}
        {noResults && (
          <ListNoResults
            title="Aucune UE ne correspond à votre recherche."
            description="Vérifiez le numéro ou l'intitulé saisi."
            onReset={explorer.resetCriteria}
          />
        )}

        {hasData && result.items.length > 0 && (
          <>
            <div className="hidden md:block">
              <UeTable
                ues={result.items}
                query={query}
                onSort={explorer.toggleSort}
                parcoursIndex={parcoursIndex}
                onEdit={(ue) => setDialog({ kind: "edit", ue })}
                onAssign={(ue) => setDialog({ kind: "assign", ue })}
                onDelete={(ue) => setDialog({ kind: "delete", ue })}
              />
            </div>
            <div className="md:hidden">
              <UeCards
                ues={result.items}
                parcoursIndex={parcoursIndex}
                onEdit={(ue) => setDialog({ kind: "edit", ue })}
                onAssign={(ue) => setDialog({ kind: "assign", ue })}
                onDelete={(ue) => setDialog({ kind: "delete", ue })}
              />
            </div>
            <DataPagination
              result={result}
              size={query.size}
              onPage={explorer.setPage}
              onSize={explorer.setSize}
            />
          </>
        )}
      </Card>

      {/* Les modales sont montées à la demande : la `key` garantit un
          formulaire remis à zéro à chaque ouverture. */}
      {dialog?.kind === "create" && (
        <UeFormDialog key="create" ue={null} open onClose={close} />
      )}
      {dialog?.kind === "edit" && (
        <UeFormDialog
          key={`edit-${dialog.ue.id}`}
          ue={dialog.ue}
          open
          onClose={close}
        />
      )}
      {dialog?.kind === "assign" && (
        <UeParcoursDialog
          key={`assign-${dialog.ue.id}`}
          ue={dialog.ue}
          currentIds={parcoursIndex.ids(dialog.ue.id)}
          parcoursList={parcoursIndex.parcoursList}
          open
          onClose={close}
        />
      )}
      {dialog?.kind === "delete" && (
        <UeDeleteDialog
          key={`delete-${dialog.ue.id}`}
          ue={dialog.ue}
          parcours={parcoursIndex.get(dialog.ue.id).parcours}
          open
          onClose={close}
        />
      )}
    </PageContainer>
  )
}
