import React from "react";
import { SearchBar } from "@/components/searchbar";
import { TableHeaderControls } from "@/components/table-header-controls";
import { cn } from "@/lib/utils";

export function TableHeader({
  title = "Expenses",
  subtitle = "Track your household spending",
  search,
  handleSearchChange,
  filters = [],
  columns = [],
  actions = null,
  hiddenColumns = [],
  onToggleColumn,
  titleClassName = "",
  subtitleClassName = "",
  searchPlaceholder = "Search ...",
  isSearchable = true,
}) {
  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <h2
            className={cn("text-2xl font-bold tracking-tight", titleClassName)}
          >
            {title}
          </h2>
          <p className={cn("text-muted-foreground", subtitleClassName)}>
            {subtitle}
          </p>
        </div>
        {actions && <div className="flex items-center gap-3">{actions}</div>}
      </div>
      {isSearchable && (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <SearchBar
              value={search}
              onChange={handleSearchChange}
              debounce={false}
              debounceDelay={1000}
              placeholder={searchPlaceholder}
            />

            {filters.map((filter, i) => (
              <div key={i}>{filter}</div>
            ))}
          </div>
          <TableHeaderControls
            columns={columns}
            onToggleColumn={onToggleColumn}
            hiddenColumns={hiddenColumns}
          />
        </div>
      )}
    </div>
  );
}
