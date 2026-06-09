import { logoConfig } from "../config/logo";

export default function SidebarHeader({ collapsed, setCollapsed }) {
  const LogoIcon = logoConfig.icon;

  return (
    <div
      className="flex items-center justify-between pl-4 pr-2 
      sm:px-2 py-2 sm:py-4 sm:rounded-full sm:border-4 sm:border-transparent 
      mb-5 sm:mb-12"
      role="banner"
    >
      <div className="flex items-center gap-1">
        <div className="text-primary">
          <LogoIcon />
        </div>

        <h2
          className={`inline-block whitespace-nowrap transition-all duration-300 origin-left
            text-md md:text-lg font-bold tracking-wide text-primary
            ${collapsed ? "opacity-0 scale-0 w-0" : "opacity-100 scale-100 w-auto"}`}
          aria-hidden={collapsed ? "true" : undefined}
        >
          {logoConfig.text}
        </h2>

        {collapsed && <span className="sr-only">{logoConfig.text}</span>}
      </div>

      <button
        type="button"
        onClick={() => setCollapsed(true)}
        aria-label="Close sidebar"
        className={`
          p-2 rounded-lg text-primary transition-all duration-300 sm:hidden cursor-pointer
          hover:text-primary/80
          focus:outline-none
          focus:ring-2
          focus:ring-primary/90
          focus:ring-offset-2
          focus:ring-offset-white
          dark:focus:ring-offset-(--color-background-unit-1-gray)

          ${collapsed ? "opacity-0 scale-0" : "opacity-100 scale-100"}
        `}
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}
