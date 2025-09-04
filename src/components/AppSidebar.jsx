import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  BadgeDollarSign,
  Blocks,
  HomeIcon as House,
  Users,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

import { useDispatch, useSelector } from "react-redux";
import { setHouseholds } from "@/store/reducers/householdSlice";
import axios from "@/lib/axios";
import HouseholdSelector from "./HouseholdSelector";
import AddHouseholdModal from "@/components/AddHouseholdModal";
import InviteMemberModal from "@/components/InviteMemberModal";
const BASE_ITEMS = [
  { title: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
  { title: "Expenses", icon: BadgeDollarSign, path: "/expenses" },
  {
    title: "Recurring Expenses",
    icon: BadgeDollarSign,
    path: "/recurring-expenses",
  },
  { title: "Categories", icon: Blocks, path: "/categories" },
  { title: "Members", icon: Users, path: "/members" },
  { title: "Requests", icon: Users, path: "/invitation-requests" },
];

const roleOf = (obj) =>
  String(
    obj?.currentUserRole ??
      obj?.role ??
      obj?.my_role ??
      obj?.membership_role ??
      ""
  ).toLowerCase();

const isAllSelected = (sel) => sel == null || !sel?.id || sel?.id === "all";

function AppSidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { open } = useSidebar();
  const dispatch = useDispatch();

  const { selectedHousehold, households } = useSelector((s) => s.household);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isInviteMemberModalOpen, setIsInviteMemberModalOpen] = useState(false);

  const fetchHouseholds = () => {
    axios
      .get("/households")
      .then((res) => dispatch(setHouseholds(res.data.data)))
      .catch((err) => console.error("Failed to fetch households", err));
  };

  useEffect(() => {
    fetchHouseholds();
  }, [dispatch]);

  const ownsAnyHousehold =
    Array.isArray(households) && households.some((h) => roleOf(h) === "owner");

  const canSeeMembers = isAllSelected(selectedHousehold)
    ? ownsAnyHousehold
    : roleOf(selectedHousehold) === "owner";

  const menuItems = BASE_ITEMS.filter((item) => {
    if (item.title === "Members") {
      return canSeeMembers;
    }
    if (item.title === "Requests") {
      return isAllSelected(selectedHousehold);
    }
    return true;
  });

  return (
    <>
      <Sidebar
        collapsible="icon"
        className={`fixed top-2 left-2 z-50 h-[calc(100vh-2rem)] overflow-y-auto rounded-xl border shadow-xl bg-white text-black dark:bg-gray-900 dark:text-white transition-width duration-200 ${
          open ? "w-64" : "w-20"
        }`}
      >
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <HouseholdSelector
                setIsAddModalOpen={setIsAddModalOpen}
                setIsInviteMemberModalOpen={setIsInviteMemberModalOpen}
              />
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>General</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {menuItems.map((item) => (
                  <SidebarMenuItem
                    key={item.title}
                    className={
                      location.pathname === item.path ? "bg-muted" : ""
                    }
                  >
                    <SidebarMenuButton
                      asChild
                      tooltip={!open ? item.title : undefined}
                      className="focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0"
                    >
                      <button
                        onClick={() => navigate(item.path)}
                        className="flex items-center gap-2 !text-black dark:!text-white w-full text-left"
                      >
                        <item.icon className="size-4 text-muted-foreground" />
                        <span>{item.title}</span>
                      </button>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter />
      </Sidebar>

      <AddHouseholdModal
        open={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={fetchHouseholds}
      />
      {selectedHousehold?.id && (
        <InviteMemberModal
          open={isInviteMemberModalOpen}
          onOpenChange={setIsInviteMemberModalOpen}
          householdId={selectedHousehold.id}
        />
      )}
    </>
  );
}

export default AppSidebar;
