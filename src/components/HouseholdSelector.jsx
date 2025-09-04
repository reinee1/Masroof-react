import React, { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { SidebarMenuButton } from "@/components/ui/sidebar";
import {
  ChevronsUpDown,
  HomeIcon as House,
  HousePlus,
  UserPlus,
  UserRoundMinus,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  setSelectedHousehold,
  setHouseholds,
} from "@/store/reducers/householdSlice";
import axios from "@/lib/axios";
import { toast } from "sonner";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipProvider,
} from "@/components/ui/tooltip";

const HouseholdSelector = ({
  setIsAddModalOpen,
  setIsInviteMemberModalOpen,
}) => {
  const dispatch = useDispatch();
  const { households, selectedHousehold } = useSelector((s) => s.household);
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLeaveHousehold = async () => {
    if (!selectedHousehold?.id) return;
    try {
      await axios.post(`/households/${selectedHousehold.id}/leave`);
      toast.success("You have left the household.");

      const updatedList = households.filter(
        (h) => h.id !== selectedHousehold.id
      );
      dispatch(setHouseholds(updatedList));
      dispatch(setSelectedHousehold(null));
      localStorage.removeItem("selectedHousehold");
      setIsLeaveModalOpen(false);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to leave household."
      );
    }
  };

  const handleSelect = (household) => {
    dispatch(setSelectedHousehold(household));
  };

  const currentUserRole = selectedHousehold?.currentUserRole?.toLowerCase();
  const isOwner = currentUserRole === "owner";
  const isAllHouseholdsSelected = !selectedHousehold;
  const canLeave = !isAllHouseholdsSelected && !isOwner;
  const canInvite = !isAllHouseholdsSelected && isOwner;

  const inviteTooltip = isAllHouseholdsSelected
    ? "Select a household before inviting a member"
    : "Only owners can invite members";

  const leaveTooltip = isAllHouseholdsSelected
    ? "Please select a household first"
    : "Owners cannot leave their household";

  return (
    <>
      <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
        <DropdownMenuTrigger asChild>
          <SidebarMenuButton
            size="lg"
            className="flex items-center gap-2 !text-black hover:!bg-gray-200 dark:hover:!bg-gray-800 rounded-md transition-colors"
          >
            <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
              <House className="size-4" />
            </div>
            <div className="flex items-center justify-between flex-1">
              <span className="text-left text-sm font-semibold truncate">
                {selectedHousehold?.name || "All Households"}
              </span>
              <ChevronsUpDown className="ml-2 size-4 text-muted-foreground" />
            </div>
          </SidebarMenuButton>
        </DropdownMenuTrigger>

        <DropdownMenuContent className="w-56" align="start" side="right">
          <DropdownMenuItem
            onSelect={() => {
              setMenuOpen(false);
              handleSelect(null);
            }}
            className={!selectedHousehold ? "bg-muted font-semibold" : ""}
          >
            <House className="mr-2 size-4" />
            All Households
          </DropdownMenuItem>
          {households.map((h) => (
            <DropdownMenuItem
              key={h.id}
              onSelect={() => {
                setMenuOpen(false);
                handleSelect(h);
              }}
              className={
                selectedHousehold?.id === h.id ? "bg-muted font-semibold" : ""
              }
            >
              <House className="mr-2 size-4" />
              {h.name}
            </DropdownMenuItem>
          ))}

          <DropdownMenuSeparator />
          <DropdownMenuItem
            onSelect={() => {
              setMenuOpen(false);
              setIsAddModalOpen(true);
            }}
          >
            <HousePlus className="mr-2 size-4" />
            Add Household
          </DropdownMenuItem>
          {canInvite ? (
            <DropdownMenuItem
              onSelect={() => {
                setMenuOpen(false);
                setIsInviteMemberModalOpen(true);
              }}
            >
              <UserPlus className="mr-2 size-4" />
              Invite Member
            </DropdownMenuItem>
          ) : (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className="w-full">
                    <DropdownMenuItem disabled onSelect={(e) => e.preventDefault()}>
                      <UserPlus className="mr-2 size-4" />
                      Invite Member
                    </DropdownMenuItem>
                  </span>
                </TooltipTrigger>
                <TooltipContent side="right">{inviteTooltip}</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
          {canLeave ? (
            <DropdownMenuItem
              onSelect={() => {
                setMenuOpen(false);
                setIsLeaveModalOpen(true);
              }}
            >
              <UserRoundMinus className="mr-2 size-4" />
              Leave Household
            </DropdownMenuItem>
          ) : (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className="w-full">
                    <DropdownMenuItem disabled onSelect={(e) => e.preventDefault()}>
                      <UserRoundMinus className="mr-2 size-4" />
                      Leave Household
                    </DropdownMenuItem>
                  </span>
                </TooltipTrigger>
                <TooltipContent side="right">{leaveTooltip}</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      
      {canLeave && (
        <Dialog open={isLeaveModalOpen} onOpenChange={setIsLeaveModalOpen}>
          <DialogContent
            onCloseAutoFocus={(e) => e.preventDefault()}
          >
            <DialogHeader>
              <DialogTitle>Leave Household</DialogTitle>
              <DialogDescription>
                Are you sure you want to leave this household? You will no longer
                have access to its data.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setIsLeaveModalOpen(false)}
              >
                Cancel
              </Button>
              <Button onClick={handleLeaveHousehold}>Leave</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
};

export default HouseholdSelector;
