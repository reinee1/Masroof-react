import React, { useState, useMemo, useEffect, useCallback } from "react";
import { useSelector } from "react-redux";
import axios from "@/lib/axios";

import { TableHeader } from "@/components/tableheader";
import { DataTable } from "@/components/ui/data-table";
import { Checkbox } from "@/components/ui/checkbox";
import { ExpenseActions } from "@/components/expense-actions";
import EditCategoryDialog from "@/components/EditCategoryDialog";
import AddCategoryModal from "@/components/AddCategoryModal";
import CategoryRowActions from "@/components/CategoryRowActions";
import { FilterCheckboxDropdown } from "@/components/filter-checkbox-dropdown";

export default function Categories() {
  const { selectedHousehold } = useSelector((state) => state.household);
  const viewingAll = !selectedHousehold?.id || selectedHousehold.id === "all";

  const [search, setSearch] = useState("");
  const [sorting, setSorting] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [columnFilters, setColumnFilters] = useState([]);
  const [columnVisibility, setColumnVisibility] = useState({});
  const [rowSelection, setRowSelection] = useState({});
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [householdMap, setHouseholdMap] = useState({});
  const [editCategory, setEditCategory] = useState(null);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [householdFilter, setHouseholdFilter] = useState([]);
  const requestRefresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  const householdOptions = useMemo(() => {
    if (!viewingAll) return [];
    return Object.values(householdMap).map((name) => ({
      value: String(name),
      label: String(name),
    }));
  }, [viewingAll, householdMap]);

  const selectedNameSet = useMemo(() => {
    const names = [];
    for (const v of householdFilter) {
      if (v == null) continue;
      if (typeof v === "object") {
        if (v.label) names.push(String(v.label));
        else if (v.name) names.push(String(v.name));
        else if (v.value) names.push(String(v.value));
      } else {
        names.push(String(v));
      }
    }
    return new Set(names.map((s) => s.toLowerCase()));
  }, [householdFilter]);

  // Columns
  const columns = useMemo(() => {
    const nameCol = {
      accessorKey: "name",
      header: () => <div className="text-left ml-4">Name</div>,
      cell: ({ row }) => (
        <div
          className="ml-4 h-10 flex items-center truncate"
          title={row.original.name}
        >
          {row.original.name}
        </div>
      ),
    };

    const colorCol = {
      accessorKey: "color",
      header: () => <div className="text-left ml-4">Color</div>,
      cell: ({ row }) => (
        <div className="flex items-center gap-2 ml-4">
          <div
            className="w-4 h-4 rounded-full border border-gray-200"
            style={{ backgroundColor: row.original.color }}
          />
          <span className="text-sm text-muted-foreground">
            {row.original.color}
          </span>
        </div>
      ),
    };

    if (viewingAll) {
      const householdCol = {
        accessorKey: "Household",
        accessorFn: (r) => r?.household?.name ?? r?.household_name ?? null,
        header: () => <div className="text-left ml-4">Household</div>,
        cell: ({ row }) => {
          const name =
            row.original?.household?.name ??
            row.original?.household_name ??
            null;
          return <div className="ml-4">{name ?? "—"}</div>;
        },
      };
      return [nameCol, colorCol, householdCol];
    }

    const selectCol = {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected()}
          indeterminate={table.getIsSomePageRowsSelected()}
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={!!row.getIsSelected()}
          onCheckedChange={(checked) => row.toggleSelected(checked === true)}
          aria-label="Select row"
        />
      ),
      enableSorting: false,
      enableHiding: false,
      size: 32,
    };

    const actionsCol = {
      id: "actions",
      enableHiding: false,
      header: () => <div className="text-left w-[60px]" />,
      cell: ({ row }) => (
        <CategoryRowActions
          category={row.original}
          onRefresh={requestRefresh}
          onEdit={setEditCategory}
        />
      ),
    };

    return [selectCol, nameCol, colorCol, actionsCol];
  }, [viewingAll, requestRefresh]);

  const filteredData = useMemo(() => {
    if (!Array.isArray(categories) || categories.length === 0) return [];

    const withIds = categories.map((item) => ({
      ...item,
      id: item.id?.toString() || Math.random().toString(),
    }));

    let out = withIds;

    if (search.trim()) {
      const q = search.toLowerCase();
      out = out.filter((c) => c?.name?.toLowerCase().includes(q));
    }

    if (viewingAll && selectedNameSet.size > 0) {
      out = out.filter((c) => {
        const hname = c?.household?.name ?? c?.household_name ?? null;
        return hname && selectedNameSet.has(String(hname).toLowerCase());
      });
    }

    return out;
  }, [categories, search, viewingAll, selectedNameSet]);

  // Fetch categories
  const fetchCategories = async () => {
    setLoading(true);
    try {
      let payload = [];
      if (viewingAll) {
        const res = await axios.get("/categories");
        payload = res?.data?.data ?? res?.data ?? [];
      } else {
        const householdId = selectedHousehold.id;
        const res = await axios.get(`/household/${householdId}/categories`);
        payload = res?.data?.data ?? res?.data ?? [];
      }

      const normalized = (Array.isArray(payload) ? payload : []).map(
        (category) => ({
          ...category,
          household_name:
            category?.household?.name ??
            category?.household_name ??
            category?.householdName ??
            null,
        })
      );

      setCategories(normalized);
    } catch (e) {
      console.error("Failed to fetch categories", e);
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, [viewingAll, selectedHousehold?.id, refreshKey]);

  useEffect(() => {
    if (!viewingAll) return;
    (async () => {
      try {
        const res = await axios.get("/households");
        const list = res?.data?.data ?? res?.data ?? [];
        const map = {};
        for (const household of list) {
          if (household?.id && household?.name)
            map[String(household.id)] = household.name;
        }
        setHouseholdMap(map);
      } catch (e) {
        console.error("Failed to fetch households", e);
      }
    })();
  }, [viewingAll]);

  useEffect(() => setRowSelection({}), [search, householdFilter]);
  useEffect(() => setPageIndex(0), [search, householdFilter]);

  const tableHeaderColumns = useMemo(() => {
    return columns
      .filter((col) => col.accessorKey)
      .map((col) => ({
        id: col.accessorKey,
        getCanHide: () => true,
        getIsVisible: () => columnVisibility[col.accessorKey] !== false,
        toggleVisibility: () => {
          setColumnVisibility((prev) => ({
            ...prev,
            [col.accessorKey]: !prev[col.accessorKey],
          }));
        },
      }));
  }, [columns, columnVisibility]);

  const hiddenColumns = useMemo(
    () =>
      Object.keys(columnVisibility).filter(
        (k) => columnVisibility[k] === false
      ),
    [columnVisibility]
  );

  const handleToggleColumn = (key, visible) =>
    setColumnVisibility((prev) => ({ ...prev, [key]: visible }));

  const handlePageSizeChange = (size) => {
    setPageIndex(0);
    setPageSize(size);
  };

  return (
    <div className="space-y-4">
      <TableHeader
        title="Categories"
        subtitle={
          viewingAll
            ? "Read-only view across all your households"
            : "View and manage your categories"
        }
        subtitleClassName="text-sm"
        search={search}
        searchPlaceholder="Search Category..."
        handleSearchChange={setSearch}
        filters={
          viewingAll
            ? [
                <FilterCheckboxDropdown
                  key="household"
                  label="Household"
                  options={householdOptions}
                  selected={householdFilter}
                  onChange={setHouseholdFilter}
                  emptyLabel="No households"
                />,
              ]
            : []
        }
        columns={tableHeaderColumns}
        hiddenColumns={hiddenColumns}
        onToggleColumn={handleToggleColumn}
        actions={
          !viewingAll ? (
            <ExpenseActions
              onCreateClick={() => setIsCategoryModalOpen(true)}
            />
          ) : null
        }
      />

      <DataTable
        data={filteredData}
        columns={columns}
        sorting={sorting}
        onSortingChange={setSorting}
        columnFilters={columnFilters}
        onColumnFiltersChange={setColumnFilters}
        columnVisibility={columnVisibility}
        onColumnVisibilityChange={setColumnVisibility}
        rowSelection={rowSelection}
        onRowSelectionChange={setRowSelection}
        manualPagination={false}
        manualSorting={false}
        pageIndex={pageIndex}
        pageSize={pageSize}
        onPageChange={setPageIndex}
        onPageSizeChange={handlePageSizeChange}
        getRowId={(row) => row.id?.toString() || Math.random().toString()}
        hasInitialized={true} // <-- same loader behavior as your single-household page
        loading={loading}
      />

      {!viewingAll && editCategory && (
        <EditCategoryDialog
          open={!!editCategory}
          onClose={() => setEditCategory(null)}
          category={editCategory}
          onUpdated={(updatedCategory) => {
            if (!updatedCategory?.id) return;
            setCategories((prev) =>
              prev.map((c) =>
                c.id === updatedCategory.id ? updatedCategory : c
              )
            );
            setEditCategory(null);
          }}
        />
      )}

      {!viewingAll && (
        <AddCategoryModal
          open={isCategoryModalOpen}
          onClose={() => setIsCategoryModalOpen(false)}
          onSuccess={fetchCategories}
        />
      )}
    </div>
  );
}
