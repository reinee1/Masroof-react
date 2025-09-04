import React, { useState } from "react";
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
import { Button } from "@/components/ui/button";

export default function RemoveMemberDialog({
  member,
  householdId,
  children, 
  onRemoved, 
  disabled = false,
}) {
  const [open, setOpen] = useState(false);
  const [removing, setRemoving] = useState(false);

  const isOwner = String(member?.role).toLowerCase() === "owner";
  const canRemove = !!householdId && !isOwner && !disabled;

  const { first_name, last_name, email } = member || {};
  const label = `${first_name} ${last_name} (${email})`;

  async function handleRemove() {
    if (!canRemove) return;
    try {
      setRemoving(true);
      await axios.delete(`/household/${householdId}/members/${member.id}`);
      toast.success("Member removed.");
      onRemoved?.();
      setOpen(false);
    } catch (e) {
      const msg = e?.response?.data?.message || "Failed to remove member.";
      toast.error(msg);
    } finally {
      setRemoving(false);
    }
  }

  const trigger = React.isValidElement(children)
    ? React.cloneElement(children, {
        disabled: !canRemove || children.props.disabled,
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
          <DialogTitle>Remove Member</DialogTitle>
          <DialogDescription>
            Are you sure you want to remove this member from the household?
            <br />
            <span className="font-medium">{label}</span>
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={removing}
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleRemove}
            disabled={!canRemove || removing}
          >
            {removing ? "Removing..." : "Remove"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
