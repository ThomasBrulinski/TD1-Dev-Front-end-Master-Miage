import { useMemo } from "react"
import {
  hasActiveCriteria,
  queryCollection,
  type BaseQuery,
  type CollectionSpec,
  type PageResult,
  type PageSize,
  type SortDir,
} from "@/lib/collection/collection"
import { queryToSearch, searchToQuery } from "@/lib/collection/searchParams"

/**
 * Pilote une liste (recherche / filtres / tri / pagination) en gardant l'état
 * dans l'URL : la recherche et la position dans la liste survivent à un
 * rechargement, à un partage de lien et au retour après une mutation.
 *
 * Générique : la fonctionnalité fournit l'état de recherche de sa route, sa
 * `CollectionSpec` et ses valeurs par défaut. Parcours et UE partagent cette
 * mécanique sans rien dupliquer.
 */
export type CollectionExplorer<T, Q extends BaseQuery> = {
  query: Q
  result: PageResult<T>
  /** Vrai si une recherche ou un filtre est actif (≠ tri / pagination). */
  hasCriteria: boolean
  update: (patch: Partial<Q>, resetPage?: boolean) => void
  setQ: (q: string) => void
  setSort: (sort: Q["sort"], dir: SortDir) => void
  toggleSort: (sort: Q["sort"]) => void
  setPage: (page: number) => void
  setSize: (size: PageSize) => void
  resetCriteria: () => void
}

export function useCollectionExplorer<T, Q extends BaseQuery>({
  search,
  navigate,
  items,
  defaults,
  spec,
  descendingFirst = [],
}: {
  /** Search params validés de la route (valeurs par défaut omises). */
  search: Partial<Q>
  /** Écrit le nouvel état dans l'URL (en `replace`, pour ne pas polluer l'historique). */
  navigate: (search: Partial<Q>) => void
  items: T[]
  defaults: Q
  spec: CollectionSpec<T, Q>
  /** Colonnes dont le premier clic trie du plus récent / grand au plus petit. */
  descendingFirst?: Array<Q["sort"]>
}): CollectionExplorer<T, Q> {
  const query = useMemo(
    () => searchToQuery(search, defaults),
    [search, defaults],
  )

  const result = useMemo(
    () => queryCollection(items, query, spec),
    [items, query, spec],
  )

  function update(patch: Partial<Q>, resetPage = true) {
    const next = {
      ...query,
      ...(resetPage ? { page: 1 } : null),
      ...patch,
    } as Q
    navigate(queryToSearch(next, defaults))
  }

  function resetCriteria() {
    // Remet à zéro recherche et filtres, mais conserve le tri et la taille de page.
    const cleared = {} as Partial<Q>
    for (const key of Object.keys(defaults) as Array<keyof Q>) {
      if (key === "sort" || key === "dir" || key === "page" || key === "size") {
        continue
      }
      cleared[key] = defaults[key]
    }
    update(cleared)
  }

  return {
    query,
    result,
    hasCriteria: hasActiveCriteria(query, defaults),
    update,
    setQ: (q) => update({ q } as Partial<Q>),
    setSort: (sort, dir) => update({ sort, dir } as Partial<Q>),
    toggleSort: (sort) =>
      update({
        sort,
        dir:
          query.sort === sort
            ? query.dir === "asc"
              ? "desc"
              : "asc"
            : descendingFirst.includes(sort)
              ? "desc"
              : "asc",
      } as Partial<Q>),
    setPage: (page) => update({ page } as Partial<Q>, false),
    setSize: (size) => update({ size } as Partial<Q>),
    resetCriteria,
  }
}
