import { useQuery, useQueryClient } from "@tanstack/react-query"
import { getUeParcours, getUes, UeApiError } from "../services/ueService"

export const UES_QUERY_KEY = ["ues", "list"] as const
export const UE_PARCOURS_QUERY_KEY = ["ues", "parcours"] as const

export const ueParcoursQueryKey = (ueId: number) =>
  [...UE_PARCOURS_QUERY_KEY, ueId] as const

export function useUes() {
  return useQuery({
    queryKey: UES_QUERY_KEY,
    queryFn: getUes,
  })
}

export function useUeParcours(ueId: number | undefined, enabled = true) {
  const queryClient = useQueryClient()
  return useQuery({
    queryKey: ueId ? ueParcoursQueryKey(ueId) : [...UE_PARCOURS_QUERY_KEY, "none"],
    queryFn: async () => {
      try {
        return await getUeParcours(ueId!)
      } catch (error) {
        if (error instanceof UeApiError && error.status === 404) {
          await queryClient.invalidateQueries({ queryKey: UES_QUERY_KEY })
        }
        throw error
      }
    },
    enabled: enabled && ueId !== undefined,
    staleTime: 30_000,
    refetchOnMount: "always",
  })
}
