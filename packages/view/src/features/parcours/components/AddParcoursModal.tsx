import { useState } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { FormDialog } from "@/components/data/FormDialog"
import { useAddParcoursForm } from "../hooks/useAddParcoursForm"
import { ParcoursForm } from "./ParcoursForm"

export function AddParcoursModal() {
  const [open, setOpen] = useState(false)

  const {
    nom,
    setNom,
    annee,
    setAnnee,
    errors,
    mutation,
    handleSubmit,
    resetForm,
  } = useAddParcoursForm(() => setOpen(false))

  function handleOpenChange(isOpen: boolean) {
    if (!isOpen) resetForm()
    setOpen(isOpen)
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={handleOpenChange}
      isPending={mutation.isPending}
      title="Nouveau parcours"
      description="Le parcours sera ajouté à la liste dès sa création."
      trigger={
        <Button type="button">
          <Plus />
          Nouveau parcours
        </Button>
      }
    >
      <ParcoursForm
        nom={nom}
        setNom={setNom}
        annee={annee}
        setAnnee={setAnnee}
        errors={errors}
        isPending={mutation.isPending}
        error={mutation.error}
        onSubmit={handleSubmit}
        onCancel={() => handleOpenChange(false)}
      />
    </FormDialog>
  )
}
