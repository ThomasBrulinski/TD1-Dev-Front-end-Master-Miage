import { GraduationCap, Plus } from "lucide-react"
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
import { DeleteParcoursDialog } from "./components/DeleteParcoursDialog"
import { ParcoursCards } from "./components/ParcoursCards"
import { ParcoursFormDialog } from "./components/ParcoursFormDialog"
import { ParcoursTable } from "./components/ParcoursTable"
import { ParcoursToolbar } from "./components/ParcoursToolbar"
import { useParcours } from "./hooks/useParcours"
import { useParcoursExplorer } from "./hooks/useParcoursExplorer"
import type { Parcours } from "./services/parcoursService"

const EMPTY: never[] = []

export function ParcoursPage() {
  const { data, isPending, isError, isRefetching, refetch } = useParcours()
  const explorer = useParcoursExplorer(data ?? EMPTY)
  const { query, result } = explorer

  const formDialog = useDialogTarget<Parcours | null>(null)
  const deleteDialog = useDialogTarget<Parcours | null>(null)

  const hasData = !isPending && !isError
  const isListEmpty = hasData && result.totalAll === 0
  const noResults = hasData && !isListEmpty && result.totalFiltered === 0

  return (
    <PageContainer>
      <PageHeader
        title="Parcours"
        description="Consultez, recherchez et organisez les parcours de formation."
        actions={
          <Button type="button" onClick={() => formDialog.show(null)}>
            <Plus />
            Nouveau parcours
          </Button>
        }
      />

      <Card className="overflow-hidden p-0">
        {hasData && !isListEmpty && (
          <ParcoursToolbar
            query={query}
            hasCriteria={explorer.hasCriteria}
            onSearch={explorer.setQ}
            onAnnee={(annee) => explorer.update({ annee })}
            onSort={explorer.setSort}
            onReset={explorer.resetCriteria}
          />
        )}

        {isPending && <ListLoading label="Chargement des parcours" />}
        {isError && (
          <ListError
            title="Impossible de charger les parcours."
            onRetry={() => refetch()}
            isRetrying={isRefetching}
          />
        )}
        {isListEmpty && (
          <ListEmpty
            icon={<GraduationCap className="size-8" />}
            title="Aucun parcours pour le moment."
            description="Utilisez « Nouveau parcours » pour créer le premier."
            action={
              <Button
                type="button"
                variant="outline"
                className="mt-2"
                onClick={() => formDialog.show(null)}
              >
                <Plus />
                Créer un parcours
              </Button>
            }
          />
        )}
        {noResults && (
          <ListNoResults
            title="Aucun parcours ne correspond à vos critères."
            description="Modifiez votre recherche ou retirez le filtre."
            onReset={explorer.resetCriteria}
          />
        )}

        {hasData && result.items.length > 0 && (
          <>
            <div className="hidden md:block">
              <ParcoursTable
                parcours={result.items}
                query={query}
                onSort={explorer.toggleSort}
                onEdit={formDialog.show}
                onDelete={deleteDialog.show}
              />
            </div>
            <div className="md:hidden">
              <ParcoursCards
                parcours={result.items}
                onEdit={formDialog.show}
                onDelete={deleteDialog.show}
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

      <ParcoursFormDialog
        open={formDialog.open}
        parcours={formDialog.target}
        onClose={formDialog.hide}
      />
      <DeleteParcoursDialog
        open={deleteDialog.open}
        parcours={deleteDialog.target}
        onClose={deleteDialog.hide}
      />
    </PageContainer>
  )
}
