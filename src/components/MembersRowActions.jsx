import React from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal } from "lucide-react";
import RemoveMemberDialog from "@/components/RemoveMemberDialog";
import EditMemberRoleDialog from "@/components/EditMemberRoleDialog";

export default function MembersRowActions({ member, householdId, onRefresh }) {
  const isOwner = String(member?.role).toLowerCase() === "owner";
  const canEdit = !!householdId && !isOwner;
  const canRemove = !!householdId && !isOwner;

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0">
          <span className="sr-only">Open menu</span>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-40">
        <EditMemberRoleDialog
          member={member}
          householdId={householdId}
          onRoleUpdated={() => onRefresh?.()}
          disabled={!canEdit}
        >
          <DropdownMenuItem disabled={!canEdit}>Edit Role</DropdownMenuItem>
        </EditMemberRoleDialog>

        <RemoveMemberDialog
          member={member}
          householdId={householdId}
          onRemoved={() => onRefresh?.()}
          disabled={!canRemove}
        >
          <DropdownMenuItem disabled={!canRemove} className="text-red-600">
            Remove
          </DropdownMenuItem>
        </RemoveMemberDialog>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
