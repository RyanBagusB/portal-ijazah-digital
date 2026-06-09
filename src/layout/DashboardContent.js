"use client";

import Header from "./Header";
import { useSidebar } from "../context/SidebarProvider";
import { sidebarConfig } from "../config/sidebar";

export default function DashboardContent({ children, role }) {
  const { collapsed, setCollapsed } = useSidebar();

  const marginClass = collapsed
    ? sidebarConfig.collapsed.contentMargin
    : sidebarConfig.expanded.contentMargin;

  return (
    <div
      className={`
        flex-1 min-h-screen
        transition-all duration-300 ease-in-out
        ${marginClass}
      `}
    >
      <Header collapsed={collapsed} setCollapsed={setCollapsed} role={role} />
      {children}
    </div>
  );
}
