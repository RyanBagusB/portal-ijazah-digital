import { redirect } from "next/navigation";

import { getSession } from "@/lib/session";
import { getRoutesByRole } from "@/utils/routeHelpers";

import { SidebarProvider } from "@/context/SidebarProvider";

import DashboardContent from "@/layout/DashboardContent";
import Sidebar from "@/layout/Sidebar";
import SidebarOverlay from "@/layout/SidebarOverlay";

export default async function DashboardLayout({ children }) {
  const session = await getSession();

  if (!session.user) {
    redirect("/auth/login");
  }

  const role = session.user.role;
  const routes = getRoutesByRole(role);

  return (
    <SidebarProvider>
      <div className="min-h-screen flex flex-col bg-background-gray">
        <SidebarOverlay />
        <Sidebar routes={routes} />

        <DashboardContent routes={routes} role={role}>{children}</DashboardContent>
      </div>
    </SidebarProvider>
  );
}
