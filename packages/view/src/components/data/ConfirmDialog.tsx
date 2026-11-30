import type { ReactNode } from "react"
import { CircleAlert, Loader2 } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { DialogFooter } from "@/components/ui/dialog"
import { FormDialog } from "./FormDialog"

/**
 * Confirmation explicite avant une action destructrice. Pendant l'appel :
 * boutons désactivés et modale verrouillée, donc pas de double suppression.
 * En cas d'échec, la modale reste ouverte avec le message du serveur.
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  pendingLabel,
  isPending,
  error,
  onConfirm,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: ReactNode
  confirmLabel: string
  pendingLabel: string
  isPending: boolean
  error?: string | null
  onConfirm: () => void
}) {
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      isPending={isPending}
    >
      <div className="text-muted-foreground grid gap-3 text-sm">
        {description}
      </div>

      {error && (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>L'action n'a pas abouti.</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          onClick={() => onOpenChange(false)}
          disabled={isPending}
        >
          Annuler
        </Button>
        <Button
          type="button"
          variant="destructive"
          onClick={onConfirm}
          disabled={isPending}
        >
          {isPending && <Loader2 className="animate-spin" />}
          {isPending ? pendingLabel : confirmLabel}
        </Button>
      </DialogFooter>
    </FormDialog>
  )
}
