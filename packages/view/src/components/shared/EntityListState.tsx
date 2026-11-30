import type { ReactNode } from "react"
import { Button } from "@/components/ui/button"

type EntityListStateProps = {
  icon: ReactNode
  title: string
  description?: ReactNode
  actionLabel?: string
  onAction?: () => void
  actionDisabled?: boolean
  actionVariant?: "default" | "outline" | "secondary" | "ghost" | "destructive" | "link"
  actionPendingLabel?: string
}

/** Présentation commune des états vide, erreur et recherche sans résultat. */
export function EntityListState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  actionDisabled = false,
  actionVariant = "outline",
  actionPendingLabel,
}: EntityListStateProps) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
      <div className="text-muted-foreground">{icon}</div>
      <p className="font-medium">{title}</p>
      {description && (
        <div className="text-sm text-muted-foreground">{description}</div>
      )}
      {actionLabel && onAction && (
        <Button
          type="button"
          variant={actionVariant}
          className="mt-2"
          onClick={onAction}
          disabled={actionDisabled}
        >
          {actionPendingLabel && actionDisabled ? actionPendingLabel : actionLabel}
        </Button>
      )}
    </div>
  )
}

type EntityListLoadingProps = {
  label: string
  rows?: number
}

/** Squelette commun pendant le chargement d'une liste. */
export function EntityListLoading({ label, rows = 5 }: EntityListLoadingProps) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={label}
      className="divide-y"
    >
      {Array.from({ length: rows }, (_, index) => (
        <div
          key={index}
          className="flex items-center justify-between gap-4 px-6 py-4"
        >
          <div className="bg-muted h-4 w-1/2 animate-pulse rounded" />
          <div className="bg-muted h-5 w-10 animate-pulse rounded-full" />
        </div>
      ))}
      <span className="sr-only">{label}…</span>
    </div>
  )
}
