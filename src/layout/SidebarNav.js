import Link from "next/link";
import { usePathname } from "next/navigation";

import ActiveIndicator from "../components/decorations/ActiveIndicator";
import { iconsMap } from "../config/icons";

function isRouteActive(route, pathname) {
  if (route.path === pathname) return true;

  return pathname.startsWith(`${route.path}/`);
}

export default function SidebarNav({ routes = [], collapsed }) {
  const pathname = usePathname();

  return (
    <nav>
      <ul className="flex flex-col gap-1">
        {routes
          .filter((r) => r.sidebar !== false)
          .map((route) => {
            const isActive = isRouteActive(route, pathname);
            const Icon = iconsMap[route.iconKey];

            const linkClasses = `
              relative flex items-center gap-3 group px-6 sm:px-2 py-2
              sm:rounded-full sm:border-4
              transition-colors duration-300
              focus:outline-none
              focus:ring-offset-dash-white dark:focus:ring-offset-(--color-background-unit-1-gray)
              ${
                isActive
                  ? "bg-background-gray dark:bg-(--color-background-unit-2-gray) sm:bg-white sm:dark:bg-(--color-background-unit-1-gray) sm:border-background-gray"
                  : "sm:border-transparent hover:bg-background-gray dark:hover:bg-(--color-background-unit-2-gray) sm:hover:bg-background-gray sm:dark:hover:bg-(--color-background-unit-2-gray) focus:bg-background-gray dark:focus:bg-(--color-background-unit-2-gray) sm:focus:bg-background-gray sm:dark:focus:bg-(--color-background-unit-2-gray)"
              }
            `;

            const labelClasses = `
              inline-block transition-all duration-300 origin-left text-base sm:text-lg whitespace-nowrap
              ${
                isActive
                  ? "dark:text-typography-primary sm:text-primary sm:dark:text-primary"
                  : "text-typography-primary dark:text-typography-secondary"
              }
              ${
                collapsed
                  ? "opacity-0 scale-0 w-0"
                  : "opacity-100 scale-100 w-auto"
              }
              group-hover:text-primary group-focus:text-primary
            `;

            const iconClasses = `
              shrink-0 size-6 sm:size-7 transition-transform duration-300
              ${
                isActive
                  ? "text-primary"
                  : "text-typography-primary dark:text-typography-secondary"
              }
              group-hover:text-primary group-focus:text-primary
            `;

            const shadowTopClasses = `
              absolute hidden sm:flex -right-3 -top-15 -z-1 w-14 h-14 rounded-full bg-transparent pointer-events-none
              ${
                isActive
                  ? "shadow-[28px_28px_0_var(--color-background-gray)]"
                  : ""
              }
            `;

            const shadowBottomClasses = `
              absolute hidden sm:flex -right-3 -bottom-15 -z-1 w-14 h-14 rounded-full bg-transparent pointer-events-none
              ${
                isActive
                  ? "shadow-[28px_-28px_0_var(--color-background-gray)]"
                  : ""
              }
            `;

            return (
              <li key={route.path}>
                <Link
                  href={route.path}
                  aria-current={isActive ? "page" : undefined}
                  className={linkClasses}
                >
                  <span className={shadowTopClasses} aria-hidden="true" />
                  <span className={shadowBottomClasses} aria-hidden="true" />
                  <ActiveIndicator className={!isActive ? "hidden" : ""} />

                  {Icon ? (
                    <Icon className={iconClasses} />
                  ) : (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={1.5}
                      stroke="currentColor"
                      className={iconClasses}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"
                      />
                    </svg>
                  )}

                  <span className={labelClasses}>{route.label}</span>
                  <span className="sr-only">{collapsed ? route.label : ""}</span>
                </Link>
              </li>
            );
          })}
      </ul>
    </nav>
  );
}
