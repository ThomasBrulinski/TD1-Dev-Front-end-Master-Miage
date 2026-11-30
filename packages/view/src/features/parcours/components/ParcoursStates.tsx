import { CircleAlert, GraduationCap, SearchX } from "lucide-react"
import { EntityListLoading, EntityListState } from "@/components/shared/EntityListState"

export function ParcoursLoading() {
  return <EntityListLoading label="Chargement des parcours" />
}

export function ParcoursError({
  onRetry,
  isRetrying,
}: {
  onRetry: () => void
  isRetrying: boolean
}) {
  return (
    <EntityListState
      icon={<CircleAlert className="size-8 text-destructive" />}
      title="Impossible de charger les parcours."
      description="Vérifiez que le serveur est démarré, puis réessayez."
      actionLabel="Réessayer"
      actionPendingLabel="Nouvelle tentative…"
      onAction={onRetry}
      actionDisabled={isRetrying}
    />
  )
}

export function ParcoursEmpty() {
  return (
    <EntityListState
      icon={<GraduationCap className="size-8" />}
      title="Aucun parcours pour le moment."
      description={'Utilisez « Nouveau parcours » pour créer le premier.'}
    />
  )
}

export function ParcoursNoResults({ onReset }: { onReset: () => void }) {
  return (
    <EntityListState
      icon={<SearchX className="size-8" />}
      title="Aucun parcours ne correspond à vos critères."
      description="Modifiez votre recherche ou retirez le filtre."
      actionLabel="Réinitialiser les critères"
      onAction={onReset}
    />
  )
}
