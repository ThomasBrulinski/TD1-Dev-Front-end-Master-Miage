import { EntityPaginationNav } from "@/components/shared/EntityPaginationNav"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  PAGE_SIZES,
  type PageSize,
  type ParcoursPageResult,
} from "../lib/parcoursQuery"

type ParcoursPaginationProps = {
  result: ParcoursPageResult
  size: PageSize
  onPage: (page: number) => void
  onSize: (size: PageSize) => void
}

export function ParcoursPagination({
  result,
  size,
  onPage,
  onSize,
}: ParcoursPaginationProps) {
  const { page, totalPages, from, to, totalFiltered, totalAll } = result

  return (
    <div className="flex flex-col gap-3 border-t px-4 py-3 text-sm md:flex-row md:items-center md:justify-between md:px-6">
      <p className="text-muted-foreground" aria-live="polite">
        {from}–{to} sur {totalFiltered}
        {totalFiltered !== totalAll && ` (${totalAll} au total)`}
      </p>

      <div className="flex items-center justify-between gap-4 md:justify-end">
        <label className="flex items-center gap-2">
          <span className="text-muted-foreground">Par page</span>
          <Select
            value={String(size)}
            onValueChange={(value) => onSize(Number(value) as PageSize)}
          >
            <SelectTrigger className="h-8 w-20">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PAGE_SIZES.map((pageSize) => (
                <SelectItem key={pageSize} value={String(pageSize)}>
                  {pageSize}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </label>

        <EntityPaginationNav
          page={page}
          totalPages={totalPages}
          onPage={onPage}
        />
      </div>
    </div>
  )
}
