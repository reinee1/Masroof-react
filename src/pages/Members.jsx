import React, { useEffect, useMemo, useState, useCallback } from "react";
import { useSelector } from "react-redux";
import axios from "@/lib/axios";
import { TableHeader } from "@/components/tableheader";
import { DataTable } from "@/components/ui/data-table";
import { Checkbox } from "@/components/ui/checkbox";
import MembersRowActions from "@/components/MembersRowActions";
import { Badge } from "@/components/ui/badge";
import { FilterCheckboxDropdown } from "@/components/filter-checkbox-dropdown";

const LABELS = {
  first_name: "First Name",
  last_name: "Last Name",
  household: "Household",
  email: "Email",
  role: "Role",
  joined_date: "Joined Date",
};

const fmtDate = (Datee) => {
  if (!Datee) return "-";
  const date =
    typeof Datee === "string" || typeof Datee === "number"
      ? new Date(Datee)
      : Datee;
  return Number.isNaN(date.getTime())
    ? String(Datee)
    : date.toLocaleDateString();
};

const getJoinedDate = (member) =>
  member?.joined_date ?? member?.joined_at ?? member?.created_at ?? null;

const isAllSelected = (selectedHousehold) =>
  selectedHousehold == null ||
  !selectedHousehold?.id ||
  selectedHousehold?.id === "all";

export default function Members() {
  const { selectedHousehold } = useSelector((state) => state.household);

  const householdId = selectedHousehold?.id;

  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasInitialized, setHasInitialized] = useState(false);

  const [householdOptions, setHouseholdOptions] = useState([]);
  const [householdFilter, setHouseholdFilter] = useState([]);

  const [search, setSearch] = useState("");
  const [sorting, setSorting] = useState([]);
  const [columnFilters, setColumnFilters] = useState([]);
  const [columnVisibility, setColumnVisibility] = useState({});
  const [rowSelection, setRowSelection] = useState({});
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [refreshKey, setRefreshKey] = useState(0);
  const requestRefresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  const fetchMembers = useCallback(async () => {
    setHasInitialized(true);
    setLoading(true);
    try {
      const endpoint = isAllSelected(selectedHousehold)
        ? "/members"
        : `/household/${selectedHousehold.id}/members`;

      const res = await axios.get(endpoint);
      const raw = res?.data?.data ?? res?.data ?? [];
      setMembers(raw);
    } catch (e) {
      console.error("Failed to fetch members:", e);
      setMembers([]);
    } finally {
      setLoading(false);
      setHasInitialized(true);
    }
  }, [selectedHousehold]);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers, refreshKey]);

  const fetchHouseholds = useCallback(async () => {
    try {
      const res = await axios.get("/households");
      const list = res?.data?.data ?? [];
      const opts = list.map((h) => ({ label: h.name, value: h.name }));
      setHouseholdOptions(opts);
    } catch (e) {
      console.error("Failed to fetch household options:", e);
      setHouseholdOptions([]);
    }
  }, []);

  useEffect(() => {
    if (isAllSelected(selectedHousehold)) {
      fetchHouseholds();
    } else {
      setHouseholdOptions([]);
      setHouseholdFilter([]);
    }
  }, [selectedHousehold, fetchHouseholds]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    let list = members;

    if (q) {
      list = list.filter(
        (member) =>
          (member.first_name ?? "").toLowerCase().includes(q) ||
          (member.last_name ?? "").toLowerCase().includes(q)
      );
    }

    if (isAllSelected(selectedHousehold) && householdFilter.length > 0) {
      const setNames = new Set(householdFilter);
      list = list.filter((member) => setNames.has(member.household?.name));
    }

    return list;
  }, [members, search, householdFilter, selectedHousehold]);

  useEffect(() => setRowSelection({}), [search, householdFilter]);

  const columns = useMemo(() => {
    const all = isAllSelected(selectedHousehold);

    const common = [
      {
        accessorKey: "first_name",
        header: () => <div className="text-left ml-4">{LABELS.first_name}</div>,
        cell: ({ row }) => (
          <div
            className="ml-4 h-10 flex items-center truncate"
            title={row.original.first_name ?? ""}
          >
            {row.original.first_name ?? "-"}
          </div>
        ),
      },
      {
        accessorKey: "last_name",
        header: () => <div className="text-left ml-4">{LABELS.last_name}</div>,
        cell: ({ row }) => (
          <div
            className="ml-4 h-10 flex items-center truncate"
            title={row.original.last_name ?? ""}
          >
            {row.original.last_name ?? "-"}
          </div>
        ),
      },
      {
        accessorKey: "email",
        header: () => <div className="text-left ml-4">{LABELS.email}</div>,
        cell: ({ row }) => (
          <div
            className="ml-4 h-10 flex items-center truncate"
            title={row.original.email ?? ""}
          >
            {row.original.email ?? "-"}
          </div>
        ),
      },
      {
        accessorKey: "role",
        header: () => <div className="text-left ml-4">{LABELS.role}</div>,
        cell: ({ row }) => {
          const r = String(row.original.role || "member");
          return (
            <div className="ml-4">
              <Badge variant="secondary" className="capitalize">
                {r}
              </Badge>
            </div>
          );
        },
      },
      {
        accessorKey: "joined_date",
        header: () => (
          <div className="text-left ml-4">{LABELS.joined_date}</div>
        ),
        cell: ({ row }) => (
          <div className="ml-4 h-10 flex items-center truncate">
            {fmtDate(getJoinedDate(row.original))}
          </div>
        ),
      },
    ];

    if (all) {
      return [
        common[0],
        common[1],
        {
          accessorKey: "household",
          header: () => (
            <div className="text-left ml-4">{LABELS.household}</div>
          ),
          cell: ({ row }) => (
            <div className="ml-4 h-10 flex items-center truncate">
              {row.original.household?.name ?? "—"}
            </div>
          ),
        },
        ...common.slice(2),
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
            onCheckedChange={(v) => row.toggleSelected(v === true)}
            aria-label="Select row"
          />
        ),
        enableSorting: false,
        enableHiding: false,
        size: 32,
      },
      ...common,
      {
        id: "actions",
        enableHiding: false,
        enableSorting: false,
        header: () => <div className="text-left w-[60px]" />,
        cell: ({ row }) => (
          <MembersRowActions
            member={row.original}
            householdId={householdId}
            onRefresh={requestRefresh}
          />
        ),
        size: 60,
      },
    ];
  }, [selectedHousehold, requestRefresh, householdId]);

  const headerColumns = useMemo(() => {
    return columns
      .filter((c) => c.accessorKey)
      .map((c) => {
        const key = c.accessorKey;
        const label = LABELS[key] || key;
        return {
          id: label,
          _key: key,
          getCanHide: () => true,
          getIsVisible: () => columnVisibility[key] !== false,
        };
      });
  }, [columns, columnVisibility]);

  const hiddenColumns = useMemo(() => {
    return Object.entries(columnVisibility)
      .filter(([_, v]) => v === false)
      .map(([key]) => LABELS[key] || key);
  }, [columnVisibility]);

  const labelToKey = useMemo(() => {
    const m = {};
    headerColumns.forEach((c) => (m[c.id] = c._key));
    return m;
  }, [headerColumns]);

  const handleToggleColumn = (idOrLabel, visible) => {
    const key = labelToKey[idOrLabel] || idOrLabel;
    setColumnVisibility((prev) => ({ ...prev, [key]: visible }));
  };

  const allForSubtitle = isAllSelected(selectedHousehold);

  return (
    <div className="space-y-4">
      <TableHeader
        title="Members"
        subtitle={
          allForSubtitle
            ? "View all your households members"
            : "View and manage household members"
        }
        subtitleClassName="text-sm"
        search={search}
        handleSearchChange={setSearch}
        columns={headerColumns}
        hiddenColumns={hiddenColumns}
        onToggleColumn={handleToggleColumn}
        actions={null}
        searchPlaceholder="Search by first or last name..."
        filters={[
          allForSubtitle && (
            <FilterCheckboxDropdown
              key="household"
              label="Household"
              options={householdOptions}
              selected={householdFilter}
              onChange={setHouseholdFilter}
            />
          ),
        ].filter(Boolean)}
      />

      <DataTable
        data={filtered}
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
        onPageSizeChange={(size) => {
          setPageIndex(0);
          setPageSize(size);
        }}
        getRowId={(row) => String(row.id)}
        hasInitialized={hasInitialized}
        loading={loading}
      />
    </div>
  );
}
