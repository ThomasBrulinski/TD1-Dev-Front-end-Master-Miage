import type { ReactNode } from "react"
import { CircleAlert, SearchX } from "lucide-react"
import { Button } from "@/components/ui/button"

/**
 * États d'une liste (chargement, erreur, vide, aucun résultat), paramétrés par
 * des libellés. Les deux pages partagent ces blocs : seuls les textes et
 * l'icône changent.
 */
export function StateBlock({
  icon,
  title,
  children,
}: {
  icon: ReactNode
  title: string
  children?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
      <div className="text-muted-foreground">{icon}</div>
      <p className="font-medium">{title}</p>
      {children}
    </div>
  )
}

export function ListLoading({
  label,
  rows = 5,
}: {
  label: string
  rows?: number
}) {
  return (
    <div role="status" aria-busy="true" aria-label={label} className="divide-y">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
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

export function ListError({
  title,
  onRetry,
  isRetrying,
}: {
  title: string
  onRetry: () => void
  isRetrying: boolean
}) {
  return (
    <StateBlock
      icon={<CircleAlert className="text-destructive size-8" />}
      title={title}
    >
      <p className="text-muted-foreground text-sm">
        Vérifiez que le serveur est démarré, puis réessayez.
      </p>
      <Button
        variant="outline"
        className="mt-2"
        onClick={onRetry}
        disabled={isRetrying}
      >
        {isRetrying ? "Nouvelle tentative…" : "Réessayer"}
      </Button>
    </StateBlock>
  )
}

export function ListEmpty({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode
  title: string
  description: string
  action?: ReactNode
}) {
  return (
    <StateBlock icon={icon} title={title}>
      <p className="text-muted-foreground text-sm">{description}</p>
      {action}
    </StateBlock>
  )
}

export function ListNoResults({
  title,
  description = "Modifiez votre recherche ou retirez les filtres.",
  onReset,
}: {
  title: string
  description?: string
  onReset: () => void
}) {
  return (
    <StateBlock icon={<SearchX className="size-8" />} title={title}>
      <p className="text-muted-foreground text-sm">{description}</p>
      <Button variant="outline" className="mt-2" onClick={onReset}>
        Réinitialiser les critères
      </Button>
    </StateBlock>
  )
}
