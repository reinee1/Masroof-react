import React from "react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { SlidersHorizontal } from "lucide-react";
export function TableHeaderControls({
  columns = [],
  hiddenColumns = [],
  onToggleColumn = () => {},
}) {
  if (!columns?.length) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          size="sm"
          variant="outline"
          className="h-8 px-1.5 !text-sm font-medium !bg-white text-black border !border-gray-300 shadow-sm rounded-md hover:!bg-gray-50"
        >
          <SlidersHorizontal className="h-4 w-4 mr-2" />
          View
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end">
        {columns
          .filter((col) => col.getCanHide?.())
          .map((col) => (
            <DropdownMenuCheckboxItem
              key={col.id}
              checked={col.getIsVisible?.()}
              onCheckedChange={() =>
                onToggleColumn(col.id, hiddenColumns.includes(col.id))
              }
              className="capitalize"
            >
              {col.id}
            </DropdownMenuCheckboxItem>
          ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
