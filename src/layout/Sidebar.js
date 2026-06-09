"use client";

import SidebarHeader from "./SidebarHeader";
import { useSidebar } from "../context/SidebarProvider";
import SidebarNav from "./SidebarNav";

import { sidebarConfig } from "../config/sidebar";

export default function Sidebar({ routes = [] }) {
  const { collapsed, setCollapsed } = useSidebar();

  return (
    <aside
      role="navigation"
      aria-label="Main sidebar"
      className={`
        fixed top-0 left-0 h-full z-50
        flex flex-col
        sm:px-2 pb-10 overflow-x-hidden
        bg-dash-white dark:bg-(--color-background-unit-1-gray)
        transition-all duration-300 ease-in-out
        ${collapsed
          ? sidebarConfig.collapsed.sidebarWidth + " -translate-x-full sm:translate-x-0"
          : sidebarConfig.expanded.sidebarWidth + " translate-x-0"}
      `}
    >
      <SidebarHeader collapsed={collapsed} setCollapsed={setCollapsed} />

      <div className="h-full flex flex-col justify-between">
        <SidebarNav routes={routes} collapsed={collapsed} />

        <div className="relative">
          <button
            onClick={() => setCollapsed(!collapsed)}
            aria-label="Expand or collapse sidebar"
            className={`
              absolute bottom-0
              hidden sm:flex
              text-typography-secondary
              hover:text-primary
              cursor-pointer
              p-2 rounded-lg
              transition-all duration-300 ease-in-out
              focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2
              focus:ring-offset-dash-white dark:focus:ring-offset-(--color-background-unit-1-gray)
              ${collapsed ? "right-1/2 translate-x-1/2" : "right-0 translate-x-0"}
            `}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className={`
                size-6 transition-transform duration-300 ease-in-out
                ${collapsed ? "rotate-270" : "rotate-450"}
              `}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3"
              />
            </svg>
          </button>
        </div>
      </div>
    </aside>
  );
}
