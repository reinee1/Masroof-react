import React, { useState, useMemo, useEffect, useCallback } from "react";
import { useSelector } from "react-redux";
import { DataTable } from "@/components/ui/data-table";
import { Checkbox } from "@/components/ui/checkbox";
import axios from "@/lib/axios";

import InvitationRequestsRowActions from "@/components/InvitationRequestsRowActions";
import { TableHeader } from "@/components/tableheader";

const InvitationRequests = () => {
  const { selectedHousehold } = useSelector((state) => state.household);

  const [sorting, setSorting] = useState([]);
  const [loading, setLoading] = useState(false);
  const [columnFilters, setColumnFilters] = useState([]);
  const [columnVisibility, setColumnVisibility] = useState({});
  const [rowSelection, setRowSelection] = useState({});
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [refreshKey, setRefreshKey] = useState(0);
  const [data, setData] = useState([]);
  const requestRefresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  const columns = useMemo(
    () => [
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
      {
        accessorKey: "senderFullName",
        accessorFn: (row) =>
          row.sender?.first_name + " " + row.sender?.last_name,

        header: () => <div className="text-left ml-4">Invited By</div>,
        cell: ({ row }) => (
          <div
            className="ml-4 "
            title={`${row.original.sender?.first_name} ${row.original.sender?.last_name}`}
          >
            {row.original.sender.first_name +
              " " +
              row.original.sender.last_name}
          </div>
        ),
      },
      {
        accessorKey: "householdName",
        accessorFn: (row) => row.household?.name,

        header: () => <div className="text-left ml-4">Household</div>,
        cell: ({ row }) => (
          <div className="ml-4 " title={`${row.original.household?.name}`}>
            {row.original.household?.name}
          </div>
        ),
      },
      {
        accessorKey: "invitationCode",
        header: () => <div className="text-left ml-4">Code</div>,
        cell: ({ row }) => (
          <div className="ml-4 " title={row.original.invitationCode}>
            {row.original.invitationCode}
          </div>
        ),
      },
      {
        accessorKey: "role",
        header: () => <div className="text-left ml-4">Role</div>,
        cell: ({ row }) => (
          <div className="ml-4 " title={row.original.role}>
            {row.original.role}
          </div>
        ),
      },
      {
        accessorKey: "status",
        header: () => <div className="text-left ml-4">Status</div>,
        cell: ({ row }) => (
          <div className="ml-4 " title={row.original.status}>
            {row.original.status}
          </div>
        ),
      },
      {
        id: "actions",
        enableHiding: false,
        header: () => <div className="text-left w-[60px]" />,

        cell: ({ row }) => (
          <InvitationRequestsRowActions
            invitation={row.original}
            onRefresh={requestRefresh}
          />
        ),
      },
    ],
    [columnVisibility]
  );

  const fetchInvitations = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`/invitations/invitation-requests`);
      if (response.data && response.data.data) {
        setData(response.data.data);
      } else if (Array.isArray(response.data)) {
        setData(response.data);
      } else {
        console.warn("Unexpected response structure:", response.data);
        setData([]);
      }
    } catch (error) {
      console.error("Failed to fetch invitations", error);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvitations();
  }, [selectedHousehold, refreshKey]);

  const handlePageSizeChange = (size) => {
    setPageIndex(0);
    setPageSize(size);
  };

  return (
    <div className="space-y-4">
      <TableHeader
        title="Household Invitation Requests"
        subtitle="View and manage your household requests"
        subtitleClassName="text-sm"
        isSearchable={false}
      />
      <DataTable
        data={data}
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
        hasInitialized={true}
        loading={loading}
      />
    </div>
  );
};

export default InvitationRequests;
