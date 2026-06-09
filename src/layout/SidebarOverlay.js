"use client";

import { useSidebar } from "../context/SidebarProvider";

export default function SidebarOverlay() {
  const { collapsed, setCollapsed } = useSidebar();

  return (
    <div
      role="presentation"
      aria-hidden={collapsed ? "true" : "false"}
      aria-label="Sidebar overlay"
      tabIndex={-1}
      className={`fixed inset-0 z-40 bg-dash-black/25 transition-opacity duration-300 sm:hidden
        ${collapsed ? "opacity-0 pointer-events-none" : "opacity-100"}`}
      onClick={() => setCollapsed(true)}
    />
  );
}
