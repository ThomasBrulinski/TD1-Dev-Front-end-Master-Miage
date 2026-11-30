import { useMemo } from "react"
import { BookMarked, Plus } from "lucide-react"
import { Card, PageContainer, PageHeader } from "@/components/layout/Page"
import { Button } from "@/components/ui/button"
import { DataPagination } from "@/components/shared/DataPagination"
import {
  ListEmpty,
  ListError,
  ListLoading,
  ListNoResults,
} from "@/components/shared/ListStates"
import { useDialogTarget } from "@/hooks/useDialogTarget"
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

export function UePage() {
  const { data, isPending, isError, isRefetching, refetch } = useUes()
  const explorer = useUeExplorer(data ?? EMPTY)
  const { query, result } = explorer

  // Une modale, un `useDialogTarget` : la page est le seul endroit qui sait
  // quelle UE est en cours de modification, d'attribution ou de suppression.
  const formDialog = useDialogTarget<Ue | null>(null)
  const assignDialog = useDialogTarget<Ue | null>(null)
  const deleteDialog = useDialogTarget<Ue | null>(null)

  // On ne charge les attributions que des UE réellement affichées.
  const visibleIds = useMemo(
    () => result.items.map((ue) => ue.id),
    [result.items],
  )
  const parcoursIndex = useUeParcours(visibleIds)

  const hasData = !isPending && !isError
  const isListEmpty = hasData && result.totalAll === 0
  const noResults = hasData && !isListEmpty && result.totalFiltered === 0

  const rowActions = {
    onEdit: formDialog.show,
    onAssign: assignDialog.show,
    onDelete: deleteDialog.show,
  }

  return (
    <PageContainer>
      <PageHeader
        title="Unités d'enseignement"
        description="Créez les UE et indiquez dans quels parcours elles sont enseignées."
        actions={
          <Button type="button" onClick={() => formDialog.show(null)}>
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
                onClick={() => formDialog.show(null)}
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
                {...rowActions}
              />
            </div>
            <div className="md:hidden">
              <UeCards
                ues={result.items}
                parcoursIndex={parcoursIndex}
                {...rowActions}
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

      <UeFormDialog
        open={formDialog.open}
        ue={formDialog.target}
        onClose={formDialog.hide}
      />
      <UeParcoursDialog
        open={assignDialog.open}
        ue={assignDialog.target}
        currentIds={
          assignDialog.target ? parcoursIndex.ids(assignDialog.target.id) : EMPTY
        }
        parcoursList={parcoursIndex.parcoursList}
        onClose={assignDialog.hide}
      />
      <UeDeleteDialog
        open={deleteDialog.open}
        ue={deleteDialog.target}
        parcours={
          deleteDialog.target
            ? parcoursIndex.get(deleteDialog.target.id).parcours
            : EMPTY
        }
        onClose={deleteDialog.hide}
      />
    </PageContainer>
  )
}
