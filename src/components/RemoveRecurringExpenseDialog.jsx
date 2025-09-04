import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal } from "lucide-react";
import EditRecurringExpenseDialog from "@/components/EditRecurringExpenseDialog";
import RemoveRecurringExpenseDialog from "@/components/RemoveRecurringExpenseDialog";

export default function RecurringExpenseRowActions({
  recurring,
  householdId,
  onRefresh,
}) {
  const canEdit = !!householdId;
  const canRemove = !!householdId;

  const [editOpen, setEditOpen] = useState(false);
  const [removeOpen, setRemoveOpen] = useState(false);

  return (
    <>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Open menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="w-40">
          <DropdownMenuItem
            disabled={!canEdit}
            onSelect={(e) => {
              e.preventDefault();
              if (canEdit) setEditOpen(true);
            }}
          >
            Edit
          </DropdownMenuItem>

          <DropdownMenuItem
            disabled={!canRemove}
            className="text-red-600"
            onSelect={(e) => {
              e.preventDefault();
              if (canRemove) setRemoveOpen(true);
            }}
          >
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Controlled dialogs (no triggers inside) */}
      <EditRecurringExpenseDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        recurring={recurring}
        householdId={householdId}
        onUpdated={() => {
          onRefresh?.();
          setEditOpen(false);
        }}
        disabled={!canEdit}
      />

      <RemoveRecurringExpenseDialog
        open={removeOpen}
        onOpenChange={setRemoveOpen}
        recurring={recurring}
        householdId={householdId}
        onRemoved={() => {
          onRefresh?.();
          setRemoveOpen(false);
        }}
        disabled={!canRemove}
      />
    </>
  );
}
