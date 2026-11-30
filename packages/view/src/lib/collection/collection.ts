/**
 * Moteur de liste générique : recherche, filtres, tri et pagination côté client.
 *
 * Il ne connaît aucune entité : chaque fonctionnalité fournit une
 * `CollectionSpec` qui décrit *où chercher* et *comment comparer*.
 * Parcours et UE partagent ainsi le même code de requête, les mêmes types de
 * résultat et donc les mêmes composants d'affichage.
 */

export type SortDir = "asc" | "desc"

export const PAGE_SIZES = [10, 25, 50] as const
export type PageSize = (typeof PAGE_SIZES)[number]

/** Partie commune à toutes les requêtes de liste. */
export type BaseQuery<SortKey extends string = string> = {
  q: string
  sort: SortKey
  dir: SortDir
  page: number
  size: PageSize
}

export type PageResult<T> = {
  items: T[]
  totalAll: number
  totalFiltered: number
  page: number
  totalPages: number
  from: number
  to: number
}

export type CollectionSpec<T, Q extends BaseQuery> = {
  /** Champs dans lesquels la recherche plein texte doit chercher. */
  searchFields: (item: T) => Array<string | null | undefined>
  /** Filtres propres à l'entité (année de formation, parcours…). */
  matches?: (item: T, query: Q) => boolean
  /** Un comparateur par clé de tri autorisée. */
  comparators: Record<Q["sort"], (a: T, b: T) => number>
  /** Départage les ex æquo pour garantir un ordre stable. */
  tiebreak: (a: T, b: T) => number
}

/** Insensible à la casse et aux accents : « Systemes » trouve « Systèmes ». */
export function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim()
}

export function parseDate(value: string): Date {
  const iso = value.includes("T") ? value : value.replace(" ", "T")
  const hasZone = /Z$|[+-]\d{2}:?\d{2}$/.test(iso)
  return new Date(hasZone ? iso : `${iso}Z`)
}

export function formatDate(value: string): string {
  const date = parseDate(value)
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("fr-FR")
}

export function compareText(a: string, b: string): number {
  return a.localeCompare(b, "fr", { sensitivity: "base" })
}

export function compareDate(a: string, b: string): number {
  return parseDate(a).getTime() - parseDate(b).getTime()
}

export function filterCollection<T, Q extends BaseQuery>(
  list: T[],
  query: Q,
  spec: CollectionSpec<T, Q>,
): T[] {
  const needle = normalize(query.q)
  return list.filter((item) => {
    if (spec.matches && !spec.matches(item, query)) return false
    if (needle === "") return true
    return spec.searchFields(item).some(
      (field) => field != null && normalize(field).includes(needle),
    )
  })
}

export function sortCollection<T, Q extends BaseQuery>(
  list: T[],
  query: Q,
  spec: CollectionSpec<T, Q>,
): T[] {
  const sign = query.dir === "asc" ? 1 : -1
  const compare = spec.comparators[query.sort as Q["sort"]]
  return [...list].sort(
    (a, b) => sign * compare(a, b) || spec.tiebreak(a, b),
  )
}

export function queryCollection<T, Q extends BaseQuery>(
  all: T[],
  query: Q,
  spec: CollectionSpec<T, Q>,
): PageResult<T> {
  const filtered = sortCollection(filterCollection(all, query, spec), query, spec)
  const totalFiltered = filtered.length
  const totalPages = Math.max(1, Math.ceil(totalFiltered / query.size))
  const page = Math.min(Math.max(1, query.page), totalPages)
  const start = (page - 1) * query.size
  const items = filtered.slice(start, start + query.size)

  return {
    items,
    totalAll: all.length,
    totalFiltered,
    page,
    totalPages,
    from: totalFiltered === 0 ? 0 : start + 1,
    to: start + items.length,
  }
}

/** Clés qui relèvent de l'affichage, pas des critères de recherche. */
const PRESENTATION_KEYS = ["sort", "dir", "page", "size"] as const

/**
 * Vrai si l'utilisateur a saisi une recherche ou activé un filtre : sert à
 * afficher le bouton « Réinitialiser » et à distinguer « liste vide » de
 * « aucun résultat ». Générique : toute clé ajoutée à la requête d'une entité
 * est prise en compte sans modifier ce fichier.
 */
export function hasActiveCriteria<Q extends BaseQuery>(
  query: Q,
  defaults: Q,
): boolean {
  return (Object.keys(defaults) as Array<keyof Q>).some((key) => {
    if ((PRESENTATION_KEYS as readonly string[]).includes(key as string)) {
      return false
    }
    const value = query[key]
    if (typeof value === "string") return value.trim() !== ""
    return value !== defaults[key]
  })
}
