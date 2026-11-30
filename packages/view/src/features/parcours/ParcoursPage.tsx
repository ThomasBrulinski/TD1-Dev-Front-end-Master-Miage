import { GraduationCap } from "lucide-react"
import { Card, PageContainer, PageHeader } from "@/components/layout/Page"
import { DataPagination } from "@/components/data/DataPagination"
import {
  ListEmpty,
  ListError,
  ListLoading,
  ListNoResults,
} from "@/components/data/ListStates"
import { AddParcoursModal } from "./components/AddParcoursModal"
import { ParcoursCards } from "./components/ParcoursCards"
import { ParcoursTable } from "./components/ParcoursTable"
import { ParcoursToolbar } from "./components/ParcoursToolbar"
import { useParcours } from "./hooks/useParcours"
import { useParcoursExplorer } from "./hooks/useParcoursExplorer"

const EMPTY: never[] = []

export function ParcoursPage() {
  const { data, isPending, isError, isRefetching, refetch } = useParcours()
  const explorer = useParcoursExplorer(data ?? EMPTY)
  const { query, result } = explorer

  const hasData = !isPending && !isError
  const isListEmpty = hasData && result.totalAll === 0
  const noResults = hasData && !isListEmpty && result.totalFiltered === 0

  return (
    <PageContainer>
      <PageHeader
        title="Parcours"
        description="Consultez, recherchez et organisez les parcours de formation."
        actions={<AddParcoursModal />}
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
          />
        )}
        {noResults && (
          <ListNoResults
            title="Aucun parcours ne correspond à vos critères."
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
              />
            </div>
            <div className="md:hidden">
              <ParcoursCards parcours={result.items} />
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
    </PageContainer>
  )
}
