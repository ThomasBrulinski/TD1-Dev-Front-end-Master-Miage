import { CircleAlert, Loader2 } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { DialogFooter } from "@/components/ui/dialog"

type EntityFormFooterProps = {
  isPending: boolean
  errorMessage: string | null
  submitLabel: string
  submitDisabled?: boolean
  onCancel: () => void
}

/** Retour d'erreur et actions communes des formulaires d'entité. */
export function EntityFormFooter({
  isPending,
  errorMessage,
  submitLabel,
  submitDisabled = false,
  onCancel,
}: EntityFormFooterProps) {
  return (
    <>
      {errorMessage && (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>L'enregistrement a échoué.</AlertTitle>
          <AlertDescription>
            {errorMessage} Votre saisie a été conservée ; corrigez-la ou réessayez.
          </AlertDescription>
        </Alert>
      )}

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isPending}
        >
          Annuler
        </Button>
        <Button type="submit" disabled={isPending || submitDisabled}>
          {isPending && <Loader2 className="animate-spin" />}
          {isPending ? "Enregistrement…" : submitLabel}
        </Button>
      </DialogFooter>
    </>
  )
}
