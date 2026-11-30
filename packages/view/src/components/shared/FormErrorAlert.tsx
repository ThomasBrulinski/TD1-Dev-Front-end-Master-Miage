import { CircleAlert } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

/**
 * Échec d'une mutation, affiché dans le formulaire (et non en toast fugace)
 * pour rester à côté du champ à corriger : la saisie est conservée et
 * l'utilisateur peut réessayer.
 */
export function FormErrorAlert({
  title,
  message,
}: {
  title: string
  message: string | null | undefined
}) {
  if (!message) return null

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
