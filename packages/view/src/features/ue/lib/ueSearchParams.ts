import { z } from "zod"
import { baseSearchShape } from "@/lib/collection/searchParams"

export const ueSearchSchema = z.object({
  ...baseSearchShape,
  sort: z.enum(["numero", "intitule", "date"]).optional().catch(undefined),
})

export type UeSearch = z.infer<typeof ueSearchSchema>
