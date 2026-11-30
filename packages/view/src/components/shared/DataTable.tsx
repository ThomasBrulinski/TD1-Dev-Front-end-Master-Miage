import type { ReactNode } from "react"
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/utils/cn"
import type { BaseQuery } from "@/lib/collection/collection"

/**
 * Tableau piloté par une description de colonnes : l'en-tête triable, les
 * `aria-sort` et la mise en forme sont écrits une seule fois. Chaque entité ne
 * fournit plus qu'un tableau de colonnes (voir ParcoursTable / UeTable).
 */
export type DataColumn<T, SortKey extends string = string> = {
  id: string
  header: ReactNode
  /** Rend la colonne triable sur cette clé. */
  sortKey?: SortKey
  cell: (item: T) => ReactNode
  className?: string
  headClassName?: string
  /** En-tête visuellement masqué (colonne d'actions). */
  srOnlyHeader?: boolean
}

type DataTableProps<T, SortKey extends string> = {
  items: T[]
  columns: Array<DataColumn<T, SortKey>>
  rowKey: (item: T) => string | number
  query?: Pick<BaseQuery<SortKey>, "sort" | "dir">
  onSort?: (sort: SortKey) => void
  caption?: string
}

export function DataTable<T, SortKey extends string>({
  items,
  columns,
  rowKey,
  query,
  onSort,
  caption,
}: DataTableProps<T, SortKey>) {
  return (
    <Table>
      {caption && <caption className="sr-only">{caption}</caption>}
      <TableHeader>
        <TableRow>
          {columns.map((column) => {
            const sortable = column.sortKey && query && onSort
            const active = sortable && query.sort === column.sortKey
            const Icon = !active
              ? ArrowUpDown
              : query.dir === "asc"
                ? ArrowUp
                : ArrowDown

            return (
              <TableHead
                key={column.id}
                className={cn("px-6 py-3", column.headClassName)}
                aria-sort={
                  active
                    ? query.dir === "asc"
                      ? "ascending"
                      : "descending"
                    : sortable
                      ? "none"
                      : undefined
                }
              >
                {sortable ? (
                  <button
                    type="button"
                    onClick={() => onSort(column.sortKey as SortKey)}
                    className="hover:text-foreground -mx-1 inline-flex items-center gap-1.5 rounded px-1 py-0.5"
                  >
                    {column.header}
                    <Icon
                      className={
                        active ? "size-3.5" : "text-muted-foreground size-3.5"
                      }
                    />
                  </button>
                ) : column.srOnlyHeader ? (
                  <span className="sr-only">{column.header}</span>
                ) : (
                  column.header
                )}
              </TableHead>
            )
          })}
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((item) => (
          <TableRow key={rowKey(item)}>
            {columns.map((column) => (
              <TableCell
                key={column.id}
                className={cn("px-6 py-3 align-middle", column.className)}
              >
                {column.cell(item)}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
