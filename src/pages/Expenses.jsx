import React, {
  useState,
  useEffect,
  useCallback,
  useRef,
  useMemo,
} from "react";
import axios from "@/lib/axios";
import debounce from "lodash/debounce";
import { TableHeader } from "@/components/tableheader";
import { DataTable } from "@/components/ui/data-table";
import { ExpenseActions } from "@/components/expense-actions";
import { FilterCheckboxDropdown } from "@/components/filter-checkbox-dropdown";
import { Checkbox } from "@/components/ui/checkbox";
import ExpenseRowActions from "@/components/ExpenseRowActions";
import { useSelector } from "react-redux";
import CreateExpenseSheet from "@/components/CreateExpenseSheet";
import EditExpenseSheet from "@/components/EditExpenseSheet";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const ExpensesPage = () => {
  const { selectedHousehold } = useSelector((state) => state.household);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [categoryOptions, setCategoryOptions] = useState([]);
  const [householdOptions, setHouseholdOptions] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState([]);
  const [householdFilter, setHouseholdFilter] = useState([]);
  const [search, setSearch] = useState("");
  const [sorting, setSorting] = useState([]);
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [totalRows, setTotalRows] = useState(0);
  const [columnVisibility, setColumnVisibility] = useState({});
  const [rowSelection, setRowSelection] = useState({});
  const [hasInitialized, setHasInitialized] = useState(false);
  const [editExpense, setEditExpense] = useState(null);
  const isAllHouseholds = !selectedHousehold?.id;
  const activeHouseholdId = selectedHousehold?.id;
  const prevFilters = useRef({
    categoryFilter: [],
    search: "",
    householdFilter: [],
  });
  const [openCreateExpense, setOpenCreateExpense] = useState(false);

  const isFilterChange = useRef(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const requestRefresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  const fetchCategories = useCallback(async () => {
    try {
      if (isAllHouseholds) {
        const res = await axios.get("/categories");
        const list = res?.data?.data ?? res?.data ?? [];
        const map = new Map();
        for (const category of list) {
          if (!category?.id || !category?.name) continue;
          map.set(String(category.id), {
            label: category.name,
            value: String(category.id),
          });
        }
        setCategoryOptions(Array.from(map.values()));
        return;
      }

      const response = await axios.get(
        `/household/${activeHouseholdId}/categories`
      );
      const formattedOptions = (response?.data?.data ?? []).map((category) => ({
        label: category.name,
        value: String(category.id),
      }));
      setCategoryOptions(formattedOptions);
    } catch (error) {
      console.error("Failed to fetch categories", error);
    }
  }, [activeHouseholdId, isAllHouseholds]);

  const fetchHouseholds = useCallback(async () => {
    try {
      const response = await axios.get("/households");
      const formattedOptions = response.data.data.map((household) => ({
        label: household.name,
        value: household.name,
      }));
      setHouseholdOptions(formattedOptions);
    } catch (error) {
      console.error("Failed to fetch households", error);
    }
  }, []);

  const fetchExpenses = useCallback(async () => {
    try {
      setLoading(true);
      const endpoint = isAllHouseholds
        ? `/expenses`
        : `/household/${activeHouseholdId}/expenses`;

      const response = await axios.get(endpoint, {
        params: {
          search,
          category_id: categoryFilter,
          sort_by: sorting[0]?.id,
          sort_dir: sorting[0]?.desc ? "desc" : "asc",
          page: pageIndex + 1,
          per_page: pageSize,
          ...(isAllHouseholds &&
            householdFilter.length > 0 && {
              household_name: householdFilter,
            }),
        },
      });

      setData(response.data.data || []);
      setTotalRows(response.data.pagination?.totalCount ?? 0);
    } catch (error) {
      console.error("Failed to fetch expenses", error);
    } finally {
      setLoading(false);
    }
  }, [
    activeHouseholdId,
    isAllHouseholds,
    search,
    categoryFilter,
    householdFilter,
    sorting,
    pageIndex,
    pageSize,
  ]);

  useEffect(() => {
    setHasInitialized(true);
    fetchCategories();
    if (isAllHouseholds) fetchHouseholds();
  }, [fetchCategories, fetchHouseholds, isAllHouseholds]);

  useEffect(() => {
    const prev = prevFilters.current;

    const filtersChanged =
      prev.search !== search ||
      JSON.stringify(prev.categoryFilter) !== JSON.stringify(categoryFilter) ||
      JSON.stringify(prev.householdFilter) !== JSON.stringify(householdFilter);

    if (filtersChanged) {
      isFilterChange.current = true;
      prevFilters.current = { categoryFilter, search, householdFilter };
    }
  }, [search, categoryFilter, householdFilter]);

  useEffect(() => {
    if (!hasInitialized) return;

    if (isFilterChange.current && pageIndex !== 0) {
      setPageIndex(0);
      return;
    }

    isFilterChange.current = false;
    fetchExpenses();
  }, [
    refreshKey,
    categoryFilter,
    householdFilter,
    search,
    pageIndex,
    sorting,
    pageSize,
    hasInitialized,
    fetchExpenses,
  ]);

  const columns = useMemo(() => {
    const base = [
      {
        id: "description",
        accessorKey: "description",
        header: () => <div className="text-left ml-4">Title</div>,
        cell: ({ row }) => (
          <div
            className="ml-4 h-10 flex items-center truncate"
            title={row.original.description}
          >
            {row.original.description}
          </div>
        ),
        size: 300,
      },
      ...(isAllHouseholds
        ? [
            {
              id: "household",
              accessorKey: "household.name",
              header: () => <div className="text-left ml-4">Household</div>,
              cell: ({ row }) => (
                <div className="ml-4 h-10 flex items-center truncate">
                  {row.original.household?.name ?? "—"}
                </div>
              ),
              size: 200,
            },
          ]
        : []),
      {
        accessorKey: "category",
        header: () => <div className="text-left ml-4">Category</div>,
        cell: ({ row }) => (
          <div className="ml-4 h-10 flex items-center truncate">
            <p
              style={{
                color: row.original.category?.color,
                borderColor: row.original.category?.color,
              }}
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "h-auto leading-relaxed cursor-text select-text",
                "hover:bg-transparent hover:text-inherit",
                "font-normal"
              )}
            >
              {row.original.category?.name}
            </p>
          </div>
        ),
        size: 150,
      },
      {
        accessorKey: "amount",
        header: () => <div className="text-left ml-4">Amount</div>,
        cell: ({ row }) => (
          <div className="ml-4 h-10 flex items-center">
            ${Number(row.original.amount).toFixed(2)}
          </div>
        ),
        size: 120,
      },
      {
        accessorKey: "date",
        header: () => <div className="text-left ml-4">Date</div>,
        cell: ({ row }) => {
          const formattedDate = new Date(row.original.date)
            .toISOString()
            .split("T")[0];
          return (
            <div className="ml-4 h-10 flex items-center">{formattedDate}</div>
          );
        },
        size: 120,
      },
      {
        accessorKey: "actions",
        id: "actions",
        enableHiding: false,
        enableSorting: false,
        header: () => <div className="text-left w-[60px]"></div>,
        cell: ({ row }) => {
          const expense = row.original;
          if (isAllHouseholds) return null;
          return (
            <div className="h-10 flex items-center justify-center">
              <ExpenseRowActions
                expense={expense}
                onEdit={setEditExpense}
                onRefresh={requestRefresh}
              />
            </div>
          );
        },
        size: 60,
      },
    ];

    return [
      {
        id: "select",
        header: ({ table }) => (
          <Checkbox
            checked={table.getIsAllPageRowsSelected()}
            indeterminate={table.getIsSomePageRowsSelected()}
            onCheckedChange={(value) =>
              table.toggleAllPageRowsSelected(!!value)
            }
            aria-label="Select all"
          />
        ),
        cell: ({ row }) => (
          <div className="h-10 flex items-center">
            <Checkbox
              checked={!!row.getIsSelected()}
              onCheckedChange={(checked) =>
                row.toggleSelected(checked === true)
              }
              aria-label="Select row"
            />
          </div>
        ),
        enableSorting: false,
        enableHiding: false,
        size: 32,
      },
      ...base,
    ];
  }, [isAllHouseholds]);

  return (
    <div className="space-y-4">
      <TableHeader
        title="Expenses"
        subtitle="Track your household spending"
        subtitleClassName="text-sm"
        search={search}
        handleSearchChange={useCallback(
          debounce((val) => {
            setSearch(val);
          }, 1000),
          []
        )}
        searchPlaceholder="Search Title..."
        filters={[
          <FilterCheckboxDropdown
            key="category"
            label="Category"
            options={categoryOptions}
            selected={categoryFilter}
            onChange={setCategoryFilter}
          />,
          isAllHouseholds && (
            <FilterCheckboxDropdown
              key="household"
              label="Household"
              options={householdOptions}
              selected={householdFilter}
              onChange={setHouseholdFilter}
            />
          ),
        ].filter(Boolean)}
        columns={columns
          .filter(
            (col) =>
              (col.id ?? col.accessorKey) &&
              (col.id ?? col.accessorKey) !== "actions"
          )
          .map((col) => {
            const key = col.id ?? col.accessorKey;
            return {
              id: key,
              getCanHide: () => true,
              getIsVisible: () => columnVisibility[key] !== false,
              toggleVisibility: () => {
                setColumnVisibility((prev) => ({
                  ...prev,
                  [key]: !prev[key],
                }));
              },
            };
          })}
        hiddenColumns={Object.keys(columnVisibility).filter(
          (k) => !columnVisibility[k]
        )}
        onToggleColumn={(key, visible) =>
          setColumnVisibility((prev) => ({ ...prev, [key]: visible }))
        }
        actions={
          !isAllHouseholds && (
            <ExpenseActions onCreateClick={() => setOpenCreateExpense(true)} />
          )
        }
      />
      <CreateExpenseSheet
        open={openCreateExpense}
        onOpenChange={setOpenCreateExpense}
        onCreated={requestRefresh}
      />

      <DataTable
        data={data}
        columns={columns}
        sorting={sorting}
        onSortingChange={setSorting}
        manualSorting
        manualPagination
        totalRows={totalRows}
        pageIndex={pageIndex}
        pageSize={pageSize}
        onPageChange={(page) => setPageIndex(page)}
        onPageSizeChange={(size) => {
          setPageIndex(0);
          setPageSize(size);
        }}
        columnVisibility={columnVisibility}
        onColumnVisibilityChange={setColumnVisibility}
        rowSelection={rowSelection}
        onRowSelectionChange={setRowSelection}
        getRowId={(row) => row.id.toString()}
        loading={loading}
        hasInitialized={hasInitialized}
      />
      {editExpense && (
        <EditExpenseSheet
          open={!!editExpense}
          onOpenChange={(v) => !v && setEditExpense(null)}
          expense={editExpense}
          onUpdated={requestRefresh}
        />
      )}
    </div>
  );
};

export default ExpensesPage;
