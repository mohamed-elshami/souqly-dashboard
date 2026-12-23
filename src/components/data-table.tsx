import {
  createSortedRowModel,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  tableFeatures,
  useTable,
  type ColumnDef,
} from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown, Search } from "lucide-react";
import { useDeferredValue, useMemo, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { errorMessage } from "@/lib/api";
import { cn } from "@/lib/utils";

export type Column<T> = {
  header: string;
  cell: (row: T) => ReactNode;
  /** Give a value to make the column sortable. */
  sort?: (row: T) => string | number;
  className?: string;
};

const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, basic: sortFn_basic },
});

const EMPTY: never[] = [];

type Props<T> = {
  columns: Column<T>[];
  data: T[] | undefined;
  /** Text searched by the search box. Leave out to hide the box. */
  search?: (row: T) => string;
  toolbar?: ReactNode;
  isLoading?: boolean;
  error?: unknown;
  onRetry?: () => void;
  emptyText?: string;
  pageSize?: number;
  isBusy?: boolean;
};

export function DataTable<T>({
  columns,
  data = EMPTY,
  search,
  toolbar,
  isLoading,
  error,
  onRetry,
  emptyText = "Nothing here yet.",
  pageSize = 10,
  isBusy,
}: Props<T>) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  // Typing stays responsive while the rows catch up.
  const deferredQuery = useDeferredValue(query);

  const filtered = useMemo(() => {
    const needle = deferredQuery.trim().toLowerCase();
    if (!needle || !search) return data;
    return data.filter((row) => search(row).toLowerCase().includes(needle));
  }, [data, deferredQuery]);

  const definitions: ColumnDef<typeof features, any>[] = columns.map((column, index) => ({
    id: String(index),
    header: column.header,
    accessorFn: (row: T) => column.sort?.(row) ?? "",
    enableSorting: Boolean(column.sort),
    // Numbers need "basic": "alphanumeric" reads the decimals as a whole number (500.5 < 500.25).
    sortFn: data[0] !== undefined && typeof column.sort?.(data[0]) === "number" ? "basic" : "alphanumeric",
  }));

  const table = useTable({ features, columns: definitions, data: filtered as any[] });
  const rows = table.getRowModel().rows;
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const current = Math.min(page, pageCount - 1);
  const visible = rows.slice(current * pageSize, (current + 1) * pageSize);

  return (
    <div className="space-y-3">
      {(search || toolbar) && (
        <div className="flex flex-wrap items-center gap-2">
          {search && (
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                aria-label="Search the table"
                placeholder="Search…"
                className="pl-8"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setPage(0);
                }}
              />
            </div>
          )}
          <div className="ml-auto flex flex-wrap items-center gap-2">{toolbar}</div>
        </div>
      )}

      <div className="overflow-hidden rounded-lg border">
        <Table>
          <TableHeader className="bg-muted/50">
            {table.getHeaderGroups().map((group) => (
              <TableRow key={group.id}>
                {group.headers.map((header, index) => {
                  const column = columns[index];
                  const sorted = header.column.getIsSorted();
                  const Icon = sorted === "asc" ? ArrowUp : sorted === "desc" ? ArrowDown : ArrowUpDown;
                  return (
                    <TableHead key={header.id} className={column.className}>
                      {column.sort ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="-ml-2.5"
                          onClick={header.column.getToggleSortingHandler()}
                        >
                          {column.header}
                          <Icon className={cn(!sorted && "opacity-40")} />
                        </Button>
                      ) : (
                        column.header
                      )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody
            aria-busy={isLoading || isBusy}
            className={cn(
              "transition-opacity duration-200",
              (query !== deferredQuery || isBusy) && "opacity-60",
            )}
          >
            {isLoading ? (
              Array.from({ length: 5 }, (_, row) => (
                <TableRow key={row}>
                  {columns.map((column, index) => (
                    <TableCell key={index} className={column.className}>
                      <Skeleton className="h-5 w-full max-w-40" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : error && data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-28 text-center">
                  <p className="text-destructive">{errorMessage(error)}</p>
                  {onRetry && (
                    <Button variant="outline" size="sm" className="mt-2" onClick={onRetry}>
                      Try again
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ) : visible.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-28 text-center text-muted-foreground">
                  {query ? "No matches." : emptyText}
                </TableCell>
              </TableRow>
            ) : (
              visible.map((row) => (
                <TableRow key={(row.original as { _id?: string })._id ?? row.id}>
                  {columns.map((column, index) => (
                    <TableCell key={index} className={column.className}>
                      {column.cell(row.original as T)}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {rows.length > pageSize && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            {current * pageSize + 1}–{current * pageSize + visible.length} of {rows.length}
          </span>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" disabled={current === 0} onClick={() => setPage(current - 1)}>
              Previous
            </Button>
            <span>
              Page {current + 1} of {pageCount}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={current >= pageCount - 1}
              onClick={() => setPage(current + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
