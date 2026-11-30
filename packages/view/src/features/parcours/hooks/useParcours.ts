import { useQuery } from "@tanstack/react-query"
import { parcoursKeys } from "@/lib/queryKeys"
import { getParcours } from "../services/parcoursService"

export { parcoursKeys }

export function useParcours() {
  return useQuery({
    queryKey: parcoursKeys.list(),
    queryFn: getParcours,
  })
}
