import { useMemo, useState } from "react"
import { useQueries, useQueryClient } from "@tanstack/react-query"
import { CircleAlert, GraduationCap, Plus, SearchX } from "lucide-react"
import { Card, PageContainer, PageHeader } from "@/components/layout/Page"
import { EntityListLoading, EntityListState } from "@/components/shared/EntityListState"
import { EntityPaginationNav } from "@/components/shared/EntityPaginationNav"
import { EntitySearchField } from "@/components/shared/EntitySearchField"
import { Button } from "@/components/ui/button"
import { useDialogTarget } from "@/hooks/useDialogTarget"
import { DeleteUeDialog } from "./components/DeleteUeDialog"
import { UeFormDialog } from "./components/UeFormDialog"
import { UeParcoursDialog } from "./components/UeParcoursDialog"
import { UeTable } from "./components/UeTable"
import { getUeParcours, UeApiError } from "./services/ueService"
import { ueParcoursQueryKey, UES_QUERY_KEY, useUes } from "./hooks/useUes"
import type { Ue } from "./services/ueService"

const PAGE_SIZE = 10

function normalizeSearch(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase("fr")
    .trim()
}

export function UesPage() {
  const queryClient = useQueryClient()
  const query = useUes()
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const formDialog = useDialogTarget<Ue | null>(null)
  const deleteDialog = useDialogTarget<Ue | null>(null)
  const parcoursDialog = useDialogTarget<Ue | null>(null)

  const allUes = query.data ?? []
  const filtered = useMemo(() => {
    const needle = normalizeSearch(search)
    if (!needle) return allUes
    return allUes.filter((ue) =>
      normalizeSearch(`${ue.numeroUe} ${ue.intitule}`).includes(needle),
    )
  }, [allUes, search])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const visibleUes = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  )

  // GET /api/ues ne contient pas les parcours : les relations sont chargées
  // uniquement pour les lignes de la page courante, via la route existante.
  const parcoursQueries = useQueries({
    queries: visibleUes.map((ue) => ({
      queryKey: ueParcoursQueryKey(ue.id),
      queryFn: async () => {
        try {
          return await getUeParcours(ue.id)
        } catch (error) {
          if (error instanceof UeApiError && error.status === 404) {
            await queryClient.invalidateQueries({ queryKey: UES_QUERY_KEY })
          }
          throw error
        }
      },
      staleTime: 30_000,
      retry: 0,
    })),
  })

  const visibleUesWithParcours: Ue[] = visibleUes.map((ue, index) => {
    const relationQuery = parcoursQueries[index]
    return {
      ...ue,
      enseigneeDans: relationQuery?.data?.enseigneeDans ?? [],
      parcoursStatus: relationQuery?.isSuccess
        ? "loaded"
        : relationQuery?.isError
          ? "error"
          : "loading",
    }
  })

  const isEmpty = query.isSuccess && allUes.length === 0
  const isNoResult = query.isSuccess && allUes.length > 0 && filtered.length === 0

  function openCreate() {
    formDialog.show(null)
  }

  function retryParcours(ueId: number) {
    const index = visibleUes.findIndex((ue) => ue.id === ueId)
    if (index >= 0) void parcoursQueries[index]?.refetch()
  }

  return (
    <PageContainer>
      <PageHeader
        title="Unités d'enseignement"
        description="Consultez les UE, gérez leurs informations et visualisez les parcours dans lesquels elles sont enseignées."
        actions={
          <Button type="button" onClick={openCreate}>
            <Plus /> Nouvelle UE
          </Button>
        }
      />

      <Card className="overflow-hidden p-0">
        {query.isSuccess && allUes.length > 0 && (
          <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <EntitySearchField
              className="w-full sm:max-w-md"
              value={search}
              onChange={(value) => {
                setSearch(value)
                setPage(1)
              }}
              placeholder="Rechercher par numéro ou intitulé…"
              ariaLabel="Rechercher une UE par numéro ou intitulé"
            />
            <p className="text-sm text-muted-foreground">
              {filtered.length} UE{filtered.length > 1 ? "s" : " "}
              {search.trim() ? " correspondante(s)" : " au total"}
            </p>
          </div>
        )}

        {query.isPending && <EntityListLoading label="Chargement des UE" />}

        {query.isError && (
          <EntityListState
            icon={<CircleAlert className="size-8 text-destructive" />}
            title="Impossible de charger les UE."
            description="Vérifiez que le serveur est démarré, puis réessayez."
            actionLabel="Réessayer"
            actionPendingLabel="Nouvelle tentative…"
            onAction={() => void query.refetch()}
            actionDisabled={query.isRefetching}
          />
        )}

        {isEmpty && (
          <EntityListState
            icon={<GraduationCap className="size-9" />}
            title="Aucune UE pour le moment."
            description="Créez la première unité d'enseignement pour commencer."
            actionLabel="Créer une UE"
            actionVariant="default"
            onAction={openCreate}
          />
        )}

        {isNoResult && (
          <EntityListState
            icon={<SearchX className="size-8" />}
            title="Aucune UE ne correspond à votre recherche."
            description={`Aucun résultat pour « ${search} ». Essayez un autre numéro ou intitulé.`}
            actionLabel="Effacer la recherche"
            onAction={() => setSearch("")}
          />
        )}

        {query.isSuccess && visibleUes.length > 0 && (
          <>
            <UeTable
              ues={visibleUesWithParcours}
              onEdit={formDialog.show}
              onDelete={deleteDialog.show}
              onManageParcours={parcoursDialog.show}
              onRetryParcours={retryParcours}
            />
            <div className="flex flex-col gap-3 border-t px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <p className="text-muted-foreground" aria-live="polite">
                Affichage de {(currentPage - 1) * PAGE_SIZE + 1} à{" "}
                {Math.min(currentPage * PAGE_SIZE, filtered.length)} sur {filtered.length} UE
              </p>
              <div className="flex justify-end">
                <EntityPaginationNav
                  page={currentPage}
                  totalPages={totalPages}
                  onPage={setPage}
                />
              </div>
            </div>
          </>
        )}
      </Card>

      <UeFormDialog
        open={formDialog.open}
        ue={formDialog.target}
        onClose={formDialog.hide}
      />
      <DeleteUeDialog
        open={deleteDialog.open}
        ue={deleteDialog.target}
        onClose={deleteDialog.hide}
      />
      <UeParcoursDialog
        open={parcoursDialog.open}
        ue={parcoursDialog.target}
        onClose={parcoursDialog.hide}
      />
    </PageContainer>
  )
}
