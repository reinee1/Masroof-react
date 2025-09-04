import React, { useState, useMemo, useCallback, useEffect } from "react";
import { useSelector } from "react-redux";
import axios from "@/lib/axios";
import { DataTable } from "@/components/ui/data-table";
import { Checkbox } from "@/components/ui/checkbox";
import { TableHeader } from "@/components/tableheader";
import { FilterCheckboxDropdown } from "@/components/filter-checkbox-dropdown";
import RecurringExpenseRowActions from "@/components/RecurringExpenseRowActions";
import EditRecurringExpenseSheet from "@/components/EditRecurringExpenseSheet";
import { ExpenseActions } from "@/components/expense-actions";
import CreateRecurringExpenseSheet from "@/components/CreateRecurringExpenseSheet";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

const fmtCurrency = (n) =>
  typeof n === "number" ? n.toFixed(2) : (Number(n) || 0).toFixed(2);
const fmtDate = (d) => {
  if (!d) return "-";
  const date = typeof d === "string" || typeof d === "number" ? new Date(d) : d;
  return Number.isNaN(date.getTime()) ? String(d) : date.toLocaleDateString();
};
const toTitle = (s) =>
  s
    ? String(s)
        .replace(/_/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase())
    : "-";

const LABELS = {
  title: "Title",
  householdName: "Household",
  categoryName: "Category",
  amount: "Amount",
  frequency: "Frequency",
  start_date: "Start Date",
  next_payment_date: "Next Payment",
};

export default function RecurringExpenses() {
  const { selectedHousehold } = useSelector((s) => s.household);
  const householdId =
    typeof selectedHousehold === "object"
      ? selectedHousehold?.id
      : selectedHousehold;
  const allMode = !householdId || householdId === "all";

  const [search, setSearch] = useState("");
  const [sorting, setSorting] = useState([]);
  const [loading, setLoading] = useState(false);
  const [columnFilters, setColumnFilters] = useState([]);
  const [columnVisibility, setColumnVisibility] = useState({
    categoryId: false,
    householdId: true,
  });
  const [rowSelection, setRowSelection] = useState({});
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [createOpen, setCreateOpen] = useState(false);
  const [recEditOpen, setRecEditOpen] = useState(false);
  const [editingRec, setEditingRec] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const requestRefresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  const [data, setData] = useState([]);

  const [categoryFilter, setCategoryFilter] = useState([]);
  const [householdFilter, setHouseholdFilter] = useState([]);

  const fetchRecurring = useCallback(async () => {
    if (!allMode && !householdId) return;
    setLoading(true);
    try {
      const endpoint = allMode
        ? `/recurring-expenses`
        : `/household/${householdId}/recurring-expenses`;
      const res = await axios.get(endpoint);
      const rows = Array.isArray(res?.data?.data)
        ? res.data.data
        : Array.isArray(res?.data)
        ? res.data
        : [];
      setData(rows);
    } catch (err) {
      console.error("Failed to fetch recurring expenses:", err);
      setData([]);
    } finally {
      setLoading(false);
    }
  }, [allMode, householdId]);

  useEffect(() => {
    fetchRecurring();
  }, [fetchRecurring, refreshKey]);

  const categoryOptions = useMemo(() => {
    const byId = new Map();
    for (const r of data || []) {
      const id = r?.category?.id ?? r?.category_id;
      const name = r?.category?.name ?? r?.category_name;
      if (id != null && name) byId.set(String(id), String(name));
    }
    return Array.from(byId.entries())
      .map(([id, name]) => ({ label: name, value: id }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [data]);

  const householdOptions = useMemo(() => {
    if (!allMode) return [];
    const byId = new Map();
    for (const r of data || []) {
      const id = r?.household?.id ?? r?.household_id;
      const name = r?.household?.name ?? r?.household_name;
      if (id != null && name) byId.set(String(id), String(name));
    }
    return Array.from(byId.entries())
      .map(([id, name]) => ({ label: name, value: String(id) }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [data, allMode]);

  useEffect(() => {
    const filters = [];
    if (search.trim()) filters.push({ id: "title", value: search.trim() });
    if (categoryFilter.length)
      filters.push({ id: "categoryId", value: categoryFilter });
    if (allMode && householdFilter.length)
      filters.push({ id: "householdId", value: householdFilter });
    setColumnFilters(filters);
    setPageIndex(0);
  }, [search, categoryFilter, householdFilter, allMode]);

  const sortText = useCallback((rowA, rowB, columnId) => {
    const a = (rowA.getValue(columnId) ?? "").toString().toLowerCase();
    const b = (rowB.getValue(columnId) ?? "").toString().toLowerCase();
    return a.localeCompare(b);
  }, []);

  const baseColumns = useMemo(
    () => [
      {
        accessorKey: "categoryId",
        accessorFn: (row) =>
          String(row?.category?.id ?? row?.category_id ?? ""),
        header: () => null,
        cell: () => null,
        enableHiding: true,
        enableSorting: false,
        filterFn: "includesStringOrArray",
      },
      {
        accessorKey: "householdId",
        accessorFn: (row) =>
          String(row?.household?.id ?? row?.household_id ?? ""),
        header: () => null,
        cell: () => null,
        enableHiding: true,
        enableSorting: false,
        filterFn: "includesStringOrArray",
      },
      // visible
      {
        accessorKey: "title",
        header: () => <div className="text-left ml-4">Title</div>,
        cell: ({ row }) => (
          <div
            className="ml-4 h-10 flex items-center truncate"
            title={row.original.title}
          >
            {row.original.title}
          </div>
        ),
        sortingFn: sortText,
        filterFn: "includesStringOrArray",
      },
      {
        accessorKey: "categoryName",
        accessorFn: (row) => row?.category?.name ?? row?.category_name ?? "",
        header: () => <div className="text-left ml-4">Category</div>,
        cell: ({ getValue, row }) => {
          const name = getValue();
          const color = row.original.category?.color;
          return (
            <div className="ml-4 h-10 flex items-center truncate">
              <p
                style={{
                  color: color,
                  borderColor: color,
                }}
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  "h-auto leading-relaxed cursor-text select-text",
                  "hover:bg-transparent hover:text-inherit",
                  "font-normal"
                )}
              >
                {name || "-"}
              </p>
            </div>
          );
        },
        enableHiding: false,
        sortingFn: sortText,
      },
      {
        accessorKey: "amount",
        header: () => <div className="text-left ml-4">Amount</div>,
        cell: ({ row }) => (
          <div
            className="ml-4 h-10 flex items-center truncate"
            title={String(row.original.amount)}
          >
            ${fmtCurrency(Number(row.original.amount))}
          </div>
        ),
      },
      {
        accessorKey: "frequency",
        header: () => <div className="text-left ml-4">Frequency</div>,
        cell: ({ row }) => (
          <div
            className="ml-4 h-10 flex items-center truncate"
            title={row.original.frequency}
          >
            {toTitle(row.original.frequency)}
          </div>
        ),
        sortingFn: sortText,
      },
      {
        accessorKey: "start_date",
        header: () => <div className="text-left ml-4">Start Date</div>,
        cell: ({ row }) => (
          <div
            className="ml-4 h-10 flex items-center truncate"
            title={row.original.start_date}
          >
            {fmtDate(row.original.start_date)}
          </div>
        ),
      },
      {
        accessorKey: "next_payment_date",
        header: () => <div className="text-left ml-4">Next Payment</div>,
        cell: ({ row }) => (
          <div
            className="ml-4 h-10 flex items-center truncate"
            title={row.original.next_payment_date}
          >
            {fmtDate(row.original.next_payment_date)}
          </div>
        ),
      },
    ],
    [sortText]
  );

  const columns = useMemo(() => {
    if (allMode) {
      return [
        {
          accessorKey: "householdName",
          accessorFn: (row) =>
            row?.household?.name ?? row?.household_name ?? "",
          header: () => <div className="text-left ml-4">Household</div>,
          cell: ({ getValue }) => {
            const name = getValue();
            return (
              <div
                className="ml-4 h-10 flex items-center truncate"
                title={name}
              >
                {name || "—"}
              </div>
            );
          },
          sortingFn: sortText,
        },
        ...baseColumns,
      ];
    }

    return [
      {
        id: "select",
        header: ({ table }) => (
          <Checkbox
            checked={table.getIsAllPageRowsSelected()}
            indeterminate={table.getIsSomePageRowsSelected()}
            onCheckedChange={(v) => table.toggleAllPageRowsSelected(!!v)}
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
      },
      ...baseColumns,
      {
        id: "actions",
        header: () => <div className="text-left w-[60px]" />,
        cell: ({ row }) => (
          <RecurringExpenseRowActions
            recurring={row.original}
            onEdit={(rec) => {
              setEditingRec(rec);
              setRecEditOpen(true);
            }}
            onRefresh={requestRefresh}
          />
        ),
      },
    ];
  }, [allMode, baseColumns, sortText, requestRefresh]);

  const togglableKeys = allMode
    ? [
        "title",
        "householdName",
        "categoryName",
        "amount",
        "frequency",
        "start_date",
        "next_payment_date",
      ]
    : [
        "title",
        "categoryName",
        "amount",
        "frequency",
        "start_date",
        "next_payment_date",
      ];

  const headerColumns = useMemo(() => {
    return togglableKeys.map((key) => ({
      id: LABELS[key] || key,
      _key: key,
      getCanHide: () => true,
      getIsVisible: () => columnVisibility[key] !== false,
    }));
  }, [togglableKeys, columnVisibility]);

  const hiddenColumns = useMemo(() => {
    return togglableKeys
      .filter((key) => columnVisibility[key] === false)
      .map((key) => LABELS[key] || key);
  }, [togglableKeys, columnVisibility]);

  const labelToKey = useMemo(() => {
    const m = {};
    headerColumns.forEach((c) => (m[c.id] = c._key));
    return m;
  }, [headerColumns]);

  const handleToggleColumn = (idOrLabel, visible) => {
    const key = labelToKey[idOrLabel] || idOrLabel;
    setColumnVisibility((prev) => ({ ...prev, [key]: visible }));
  };

  const filteredData = useMemo(() => {
    const list = Array.isArray(data) ? data : [];
    if (!search.trim()) return list;
    const q = search.toLowerCase();
    return list.filter((e) => e?.title?.toLowerCase().includes(q));
  }, [search, data]);

  useEffect(
    () => setRowSelection({}),
    [search, categoryFilter, householdFilter]
  );
  useEffect(() => setPageIndex(0), [search, categoryFilter, householdFilter]);

  const handlePageSizeChange = (size) => {
    setPageIndex(0);
    setPageSize(size);
  };
  const handleCategoryChange = useCallback((vals) => {
    setCategoryFilter((Array.isArray(vals) ? vals : []).map((v) => String(v)));
  }, []);
  const handleHouseholdChange = useCallback((vals) => {
    setHouseholdFilter((Array.isArray(vals) ? vals : []).map((v) => String(v)));
  }, []);

  return (
    <div className="space-y-4">
      <TableHeader
        title="Recurring Expenses"
        subtitle={
          allMode
            ? "Recurring expenses of all your households"
            : "View and manage your recurring rules"
        }
        subtitleClassName="text-sm"
        search={search}
        searchPlaceholder="Search Title..."
        handleSearchChange={setSearch}
        columns={headerColumns}
        hiddenColumns={hiddenColumns}
        onToggleColumn={handleToggleColumn}
        filters={[
          <FilterCheckboxDropdown
            key="category-filter"
            label="Category"
            options={categoryOptions}
            selected={categoryFilter}
            onChange={handleCategoryChange}
          />,
          allMode && (
            <FilterCheckboxDropdown
              key="household-filter"
              label="Household"
              options={householdOptions}
              selected={householdFilter}
              onChange={handleHouseholdChange}
            />
          ),
        ].filter(Boolean)}
        actions={
          allMode ? null : (
            <ExpenseActions onCreateClick={() => setCreateOpen(true)} />
          )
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
        getRowId={(row) => String(row.id)}
        hasInitialized={true}
        loading={loading}
      />

      {!allMode && (
        <>
          <EditRecurringExpenseSheet
            open={recEditOpen}
            onOpenChange={setRecEditOpen}
            recurring={editingRec}
            onUpdated={requestRefresh}
          />
          {createOpen && (
            <CreateRecurringExpenseSheet
              open={createOpen}
              onOpenChange={setCreateOpen}
              onCreated={requestRefresh}
            />
          )}
        </>
      )}
    </div>
  );
}
