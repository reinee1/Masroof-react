import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { MoreHorizontal } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import axios from "@/lib/axios";

export default function InvitationRequestsRowActions({
  invitation,
  onRefresh,
}) {
  const [openStatusModal, setOpenStatusModal] = useState(false);
  const [statusValue, setStatusValue] = useState("");
  const [statusLoading, setStatusLoading] = useState(false);

  const handleStatusModal = (status) => {
    setStatusValue(status);
    setOpenStatusModal(true);
  };

  const handleStatus = async (status) => {
    try {
      setStatusLoading(true);
      const res = await axios.post(
        `/invitations/${invitation.invitationCode}/${status}`
      );
      toast.success(
        res.data.message ||
          "Invitation " + (status === "accept" ? "Accepted" : "Rejected")
      );
      setOpenStatusModal(false);
      onRefresh?.();
    } catch (err) {
      const backendError = err.response?.data?.message;
      toast.error(backendError || "Failed to process invitation.");
    } finally {
      setStatusLoading(false);
    }
  };

  return (
    <>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Open menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => handleStatusModal("accept")}>
            Accept
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => handleStatusModal("reject")}
            className="text-red-600"
          >
            Reject
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={openStatusModal} onOpenChange={setOpenStatusModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {statusValue === "accept" ? "Accept" : "Reject"} Invitation
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to{" "}
              {statusValue === "accept" ? "Accept" : "Reject"} this invitation ?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setOpenStatusModal(false)}
              disabled={statusLoading}
            >
              Cancel
            </Button>
            <Button
              variant={statusValue === "accept" ? "default" : "destructive"}
              onClick={() => handleStatus(statusValue)}
              disabled={statusLoading}
            >
              {statusLoading && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              {statusValue === "accept" ? "Accept" : "Reject"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
