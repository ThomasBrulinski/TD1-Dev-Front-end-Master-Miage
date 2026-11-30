import { useState } from "react"

/**
 * Retient quel élément une modale est en train de traiter.
 *
 * `target` est conservé pendant l'animation de fermeture, pour que le contenu
 * ne disparaisse pas brutalement. Utilisé par la page Parcours et la page UE.
 */
export function useDialogTarget<T>(initial: T) {
  const [target, setTarget] = useState<T>(initial)
  const [open, setOpen] = useState(false)
  return {
    target,
    open,
    show: (value: T) => {
      setTarget(value)
      setOpen(true)
    },
    hide: () => setOpen(false),
  }
}
