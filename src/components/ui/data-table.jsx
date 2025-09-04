import * as React from "react";
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  flexRender,
} from "@tanstack/react-table";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { TablePagination } from "@/components/table-pagination";
import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  CircleX,
  Loader2,
} from "lucide-react";

function SortableHeader({ column, children }) {
  if (!column.getCanSort()) {
    return <div className="flex items-center">{children}</div>;
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="h-auto p-0 !bg-transparent hover:bg-transparent justify-start font-medium text-gray-700 text-sm"
        >
          <div className="flex items-center space-x-1">
            <span className="font-bold">{children}</span>
            <ArrowUpDown className="h-4 w-4" />
          </div>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-40">
        <DropdownMenuItem
          onClick={() => column.toggleSorting(false)}
          className="flex items-center space-x-2"
        >
          <ArrowUp className="h-4 w-4" />
          <span>Asc</span>
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => column.toggleSorting(true)}
          className="flex items-center space-x-2"
        >
          <ArrowDown className="h-4 w-4" />
          <span>Desc</span>
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => column.clearSorting()}
          className="flex items-center space-x-2"
        >
          <CircleX className="h-4 w-4" />
          <span>Clear</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function DataTable({
  data,
  columns,
  sorting = [],
  onSortingChange = () => {},
  columnFilters = [],
  onColumnFiltersChange = () => {},
  columnVisibility = {},
  onColumnVisibilityChange = () => {},
  rowSelection = {},
  onRowSelectionChange = () => {},
  manualPagination = false,
  manualSorting = false,
  totalRows = 0,
  pageIndex = 0,
  pageSize = 10,
  onPageChange = () => {},
  onPageSizeChange = () => {},
  getRowId,
  loading = false,
  hasInitialized = false,
}) {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
      pagination: {
        pageIndex,
        pageSize,
      },
    },
    onSortingChange,
    onColumnFiltersChange,
    onColumnVisibilityChange,
    onRowSelectionChange,
    ...(manualSorting ? { manualSorting: true } : {}),
    ...(manualPagination
      ? {
          manualPagination: true,
          pageCount: Math.ceil(totalRows / pageSize),
        }
      : {}),
    filterFns: {
      includesStringOrArray: (row, columnId, filterValue) => {
        const value = row.getValue(columnId);
        if (typeof filterValue === "string") {
          return String(value)
            .toLowerCase()
            .includes(filterValue.toLowerCase());
        }
        if (Array.isArray(filterValue)) {
          return filterValue.includes(value);
        }
        return true;
      },
    },
      getRowId,
  });


  const totalPages = manualPagination
    ? Math.max(1, Math.ceil(totalRows / pageSize))
    : Math.max(1, table.getPageCount());

  const visibleColumns = table.getVisibleFlatColumns();

  return (
    <div className="space-y-4 overflow-hidden w-full">
      <div className="rounded-lg border bg-white">
        <div className="w-full overflow-x-auto">
          <Table className="min-w-[1000px] w-full">
            <TableHeader className="bg-transparent hover:!bg-gray-50">
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow
                  key={headerGroup.id}
                  className="border-b border-gray-200/60 hover:!bg-gray-50"
                >
                  {headerGroup.headers.map((header) => (
                    <TableHead
                      key={header.id}
                      className="h-12 px-4 text-left align-middle border-0"
                    >
                      {header.isPlaceholder ? null : (
                        <SortableHeader column={header.column}>
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                        </SortableHeader>
                      )}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>

            <TableBody>
              {!hasInitialized ? (
                <TableRow>
                  <TableCell
                    colSpan={visibleColumns.length}
                    className="h-24 text-center"
                  />
                </TableRow>
              ) : loading ? (
                <TableRow>
                  <TableCell
                    colSpan={visibleColumns.length}
                    className="h-24 text-center"
                  >
                    <Loader2 className="h-6 w-6 animate-spin text-gray-600 mx-auto" />
                  </TableCell>
                </TableRow>
              ) : table.getRowModel().rows.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() && "selected"}
                    className="border-b border-gray-100 hover:!bg-gray-50"
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id} className="px-4 py-1">
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={visibleColumns.length}
                    className="h-24 text-center"
                  >
                    No results.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <div className="w-full px-4 pb-4">
        <TablePagination
          currentPage={pageIndex + 1}
          totalPages={totalPages}
          pageSize={pageSize}
          totalRows={
            manualPagination
              ? totalRows
              : table.getFilteredRowModel().rows.length
          }
          selectedCount={table.getFilteredSelectedRowModel().rows.length}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
        />
      </div>
    </div>
  );
}
