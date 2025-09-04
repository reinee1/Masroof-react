import React from "react";
import { Outlet } from "react-router-dom";
import { SidebarProvider } from "@/components/ui/sidebar";
import Header from "@/components/Header";
import AppSidebar from "@/components/AppSidebar";
import NotificationsGate from "@/notify/NotificationsGate";
//login? then dashboard
const ProtectedLayout = () => {
  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex min-h-screen w-screen overflow-hidden">
        <AppSidebar />
        <div className="flex flex-1 flex-col w-full overflow-hidden">
          <Header />
          <NotificationsGate />
          <main className="flex-1 bg-white dark:bg-gray-900 text-black dark:text-white px-6 pt-6 overflow-hidden">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default ProtectedLayout;
