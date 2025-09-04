import React, { useState } from "react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { ModeToggle } from "./ModeToggle";
import { useSelector } from "react-redux";
import ProfileMenu from "./ProfileMenu";
import LogoutDialog from "./LogoutDialog";
import NotificationBell from "@/components/NotificationBell";

const Header = () => {
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const user = useSelector((state) => state.auth.user);

  return (
    <>
      <header className="flex h-16 w-full items-center px-3 sm:px-5">
        <div className="flex items-center gap-4">
          <SidebarTrigger className="size-8 focus:outline-none focus:ring-0" />
          <div className="flex items-center gap-2 text-sm leading-none">
            <div className="h-6 w-px bg-gray-300" />
            <span className="font-semibold capitalize">Masroof</span>
          </div>
        </div>

        <div className="flex items-center gap-2 ml-auto">
            <NotificationBell />
          <ModeToggle />
          <ProfileMenu user={user} onLogout={() => setShowLogoutDialog(true)} />

        </div>
      </header>

      <LogoutDialog
        open={showLogoutDialog}
        onClose={() => setShowLogoutDialog(false)}
      />
    </>
  );
};

export default Header;
