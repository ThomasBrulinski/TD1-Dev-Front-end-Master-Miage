import type { ReactNode } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

type EntityFormDialogProps = {
  open: boolean
  isSaving: boolean
  title: string
  description: ReactNode
  onClose: () => void
  children: ReactNode
  contentClassName?: string
}

/** Coquille commune des formulaires d'entité : ouverture, fermeture et en-tête. */
export function EntityFormDialog({
  open,
  isSaving,
  title,
  description,
  onClose,
  children,
  contentClassName,
}: EntityFormDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next && !isSaving) onClose()
      }}
    >
      <DialogContent
        className={contentClassName}
        showCloseButton={!isSaving}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  )
}
