import { z } from "zod"
import { baseSearchShape } from "@/lib/collection/searchParams"

export const parcoursSearchSchema = z.object({
  ...baseSearchShape,
  sort: z.enum(["nom", "annee", "date"]).optional().catch(undefined),
  annee: z
    .union([z.literal(1), z.literal(2)])
    .optional()
    .catch(undefined),
})

export type ParcoursSearch = z.infer<typeof parcoursSearchSchema>
