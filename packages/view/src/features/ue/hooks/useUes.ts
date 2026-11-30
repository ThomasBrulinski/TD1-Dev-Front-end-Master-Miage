import { useQuery } from "@tanstack/react-query"
import { ueKeys } from "@/lib/queryKeys"
import { getUes } from "../services/ueService"

export { ueKeys }

export function useUes() {
  return useQuery({
    queryKey: ueKeys.list(),
    queryFn: getUes,
  })
}
