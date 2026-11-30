import type { ReactNode } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { cn } from "@/utils/cn"

/**
 * Coquille de modale de formulaire, partagée par les parcours et les UE.
 * Son rôle « métier » : empêcher la fermeture pendant qu'une mutation est en
 * cours, pour que l'utilisateur ne puisse pas quitter un enregistrement en vol
 * ni relancer la même action.
 */
export function FormDialog({
  open,
  onOpenChange,
  title,
  description,
  isPending = false,
  trigger,
  className,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: ReactNode
  isPending?: boolean
  trigger?: ReactNode
  className?: string
  children: ReactNode
}) {
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next && isPending) return
        onOpenChange(next)
      }}
    >
      {trigger && <DialogTrigger>{trigger}</DialogTrigger>}
      <DialogContent className={cn("sm:max-w-md", className)}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  )
}
