import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"

type EntityPaginationNavProps = {
  page: number
  totalPages: number
  onPage: (page: number) => void
}

/** Navigation de pages commune aux listes d'entités. */
export function EntityPaginationNav({
  page,
  totalPages,
  onPage,
}: EntityPaginationNavProps) {
  return (
    <nav aria-label="Pagination" className="flex items-center gap-2">
      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={() => onPage(page - 1)}
        disabled={page <= 1}
        aria-label="Page précédente"
      >
        <ChevronLeft />
      </Button>
      <span className="min-w-20 text-center tabular-nums" aria-live="polite">
        Page {page} / {totalPages}
      </span>
      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={() => onPage(page + 1)}
        disabled={page >= totalPages}
        aria-label="Page suivante"
      >
        <ChevronRight />
      </Button>
    </nav>
  )
}
