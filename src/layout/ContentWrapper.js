"use client";

import Breadcrumbs from "../components/ui/Breadcrumbs";
import { usePathname } from "next/navigation";
import { getBreadcrumbs } from "../utils/routeHelpers";

export default function ContentWrapper({
  children,
  actions = null,
  className = "",
  headerClass = "",
}) {
  const pathname = usePathname();
  const crumbs = getBreadcrumbs(pathname);

  return (
    <div className={`p-6 flex flex-col max-w-7xl mx-auto gap-y-8 ${className}`}>
      <div className={`flex items-center justify-between ${headerClass}`}>
        <div className="flex flex-col gap-y-1 sm:gap-y-2">
          <h1 className="text-2xl sm:text-3xl font-bold text-typography-primary">
            {crumbs.length > 0 ? crumbs[crumbs.length - 1].label : "Dashboard"}
          </h1>
          <Breadcrumbs crumbs={crumbs} />
        </div>
        {actions}
      </div>

      {children}
    </div>
  );
}
