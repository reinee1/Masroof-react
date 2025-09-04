import React, { useEffect, useState } from "react";
import axios from "@/lib/axios";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";

const DEFAULT_ROLE_OPTIONS = [
  { value: "editor", label: "Editor" },
  { value: "member", label: "Member" },
];

export default function EditMemberRoleDialog({
  member,
  householdId,
  children, 
  onRoleUpdated, 
  disabled = false,
  roleOptions = DEFAULT_ROLE_OPTIONS,
}) {
  const [open, setOpen] = useState(false);
  const [roleValue, setRoleValue] = useState(String(member?.role || ""));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) setRoleValue(String(member?.role || ""));
  }, [open, member?.role]);

  const isOwner = String(member?.role).toLowerCase() === "owner";
  const canEdit = !!householdId && !isOwner && !disabled;

  
  const { first_name, last_name, email } = member || {};
  const label = `${first_name} ${last_name} (${email})`;

  async function handleSaveRole() {
    if (!canEdit) return;
    if (!roleValue || roleValue === member?.role) {
      setOpen(false);
      return;
    }
    try {
      setSaving(true);
      await axios.put(`/household/${householdId}/members/${member.id}/role`, {
        role: roleValue,
      });
      toast.success("Role updated.");
      onRoleUpdated?.(roleValue);
      setOpen(false);
    } catch (e) {
      const msg = e?.response?.data?.message || "Failed to update role.";
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  }

  const trigger = React.isValidElement(children)
    ? React.cloneElement(children, {
        disabled: !canEdit || children.props.disabled,
        onSelect: (ev) => {
          ev?.preventDefault?.();
          children.props.onSelect?.(ev);
          setOpen(true);
        },
        onClick: (ev) => {
          children.props.onClick?.(ev);
          setOpen(true);
        },
      })
    : null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {trigger ? <DialogTrigger asChild>{trigger}</DialogTrigger> : null}

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Role</DialogTitle>
          <DialogDescription>{label}</DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <div className="text-sm text-muted-foreground">Role</div>
          <Select
            value={roleValue}
            onValueChange={setRoleValue}
            disabled={!canEdit || saving}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select a role" />
            </SelectTrigger>
            <SelectContent>
              {roleOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <DialogFooter className="mt-6">
          <Button
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={saving}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSaveRole}
            disabled={!canEdit || saving || roleValue === member?.role}
          >
            {saving ? "Saving..." : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
