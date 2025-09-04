import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";

export function TablePagination({
  currentPage = 1,
  totalPages = 1,
  pageSize = 10,
  totalRows = 0,
  onPageChange = () => {},
  onPageSizeChange = () => {},
  selectedCount = 0,
}) {
  const pageSizes = [10, 20, 30, 50];

  const start = totalRows === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const end = Math.min(currentPage * pageSize, totalRows);

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 py-4 text-sm">
      <div className="flex flex-col sm:flex-row sm:items-center sm:gap-4 text-muted-foreground">
        <span>
          Showing {start}–{end} of {totalRows}
        </span>
        <span className="hidden sm:inline">•</span>
        <span>
          {selectedCount} of {totalRows} row(s) selected
        </span>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground">Rows per page</span>
          <Select
            value={pageSize.toString()}
            onValueChange={(value) => onPageSizeChange(Number(value))}
          >
            <SelectTrigger className="w-[80px] h-8 !bg-white !shadow-sm !border !border-gray-300 hover:!bg-gray-50 !text-sm rounded-md">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {pageSizes.map((size) => (
                <SelectItem key={size} value={size.toString()}>
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <span>
          Page {currentPage} of {totalPages}
        </span>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onPageChange(0)}
            disabled={currentPage <= 1}
            className="!bg-white !shadow-sm !border !border-gray-300 hover:!bg-gray-50 !text-sm rounded-md"
          >
            <ChevronsLeftIcon className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onPageChange(currentPage - 2)}
            disabled={currentPage <= 1}
            className="!bg-white !shadow-sm !border !border-gray-300 hover:!bg-gray-50 !text-sm rounded-md"
          >
            <ChevronLeftIcon className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onPageChange(currentPage)}
            disabled={currentPage >= totalPages}
            className="!bg-white !shadow-sm !border !border-gray-300 hover:!bg-gray-50 !text-sm rounded-md"
          >
            <ChevronRightIcon className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onPageChange(totalPages - 1)}
            disabled={currentPage >= totalPages}
            className="!bg-white !shadow-sm !border !border-gray-300 hover:!bg-gray-50 !text-sm rounded-md"
          >
            <ChevronsRightIcon className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
