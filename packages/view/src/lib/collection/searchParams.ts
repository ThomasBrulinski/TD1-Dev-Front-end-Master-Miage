import { z } from "zod"
import { PAGE_SIZES, type BaseQuery } from "./collection"

/**
 * Schémas et conversions partagés entre l'URL et l'état de liste.
 * Chaque entité compose `baseSearchShape` avec ses propres filtres.
 */
export const baseSearchShape = {
  q: z.string().optional().catch(undefined),
  dir: z.enum(["asc", "desc"]).optional().catch(undefined),
  page: z.number().int().min(1).optional().catch(undefined),
  size: z
    .union([z.literal(PAGE_SIZES[0]), z.literal(PAGE_SIZES[1]), z.literal(PAGE_SIZES[2])])
    .optional()
    .catch(undefined),
}

/** URL (partielle, valeurs par défaut omises) → état de liste complet. */
export function searchToQuery<Q extends BaseQuery>(
  search: Partial<Q>,
  defaults: Q,
): Q {
  const query = { ...defaults }
  for (const key of Object.keys(defaults) as Array<keyof Q>) {
    const value = search[key]
    if (value !== undefined) query[key] = value as Q[keyof Q]
  }
  return query
}

/**
 * État de liste → URL minimale : seules les valeurs qui s'écartent des
 * défauts sont écrites, pour garder des liens lisibles et partageables.
 */
export function queryToSearch<Q extends BaseQuery>(
  query: Q,
  defaults: Q,
): Partial<Q> {
  const search: Partial<Q> = {}
  for (const key of Object.keys(defaults) as Array<keyof Q>) {
    const value = query[key]
    const isEmptyText = typeof value === "string" && value.trim() === ""
    if (!isEmptyText && value !== defaults[key] && value !== null) {
      search[key] = value
    }
  }
  return search
}
