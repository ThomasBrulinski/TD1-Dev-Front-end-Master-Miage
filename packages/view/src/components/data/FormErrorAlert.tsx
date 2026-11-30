import { CircleAlert } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

/**
 * Message d'échec d'une mutation, affiché dans le formulaire (et non en toast)
 * pour rester à côté du champ à corriger : la saisie est conservée et
 * l'utilisateur peut réessayer.
 */
export function FormErrorAlert({
  title,
  error,
}: {
  title: string
  error: unknown
}) {
  if (!error) return null
  const message =
    error instanceof Error
      ? error.message
      : "Une erreur inattendue est survenue."

  return (
    <Alert variant="destructive">
      <CircleAlert />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>
        {message} Votre saisie a été conservée, vous pouvez réessayer.
      </AlertDescription>
    </Alert>
  )
}
