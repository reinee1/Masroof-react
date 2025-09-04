import React, { useState } from "react";
import { useSelector } from "react-redux";
import axios from "@/lib/axios";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

export default function DeleteRecurringExpenseDialog({
  open,
  onOpenChange,
  recurring,
  onRefresh,
}) {
  const { selectedHousehold } = useSelector((s) => s.household);
  const householdId =
    typeof selectedHousehold === "object"
      ? selectedHousehold?.id
      : selectedHousehold;

  const [isDeleting, setIsDeleting] = useState(false);

  const handleDeleteConfirm = async () => {
    if (!recurring?.id || !householdId) return;
    try {
      setIsDeleting(true);
      const res = await axios.delete(
        `/household/${householdId}/recurring-expenses/${recurring.id}`
      );
      toast.success(
        res.data?.message || "Recurring expense deleted successfully!"
      );
      onOpenChange(false);
      onRefresh?.();
    } catch (err) {
      const backendError = err.response?.data?.message;
      toast.error(backendError || "Failed to delete recurring expense.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Delete Recurring Expense</DialogTitle>
          <DialogDescription>
            Are you sure you want to delete{" "}
            <span className="font-semibold">
              {recurring?.title ?? recurring?.name ?? "this item"}
            </span>
            ? This action cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleDeleteConfirm}
            disabled={isDeleting}
          >
            {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isDeleting ? "Deleting..." : "Delete"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
