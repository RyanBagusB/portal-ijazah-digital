"use client";

import ToggleSwitch from "@/components/ui/ToggleSwitch";
import { useTheme } from "@/context/ThemeProvider";

export default function AuthLayoutClient({ children }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen flex flex-col bg-background-gray text-typography-primary">
      <header
        className="
          sticky top-0 z-10
          flex items-center justify-between
          px-4 py-3 sm:px-6 sm:py-4
          bg-dash-white
          dark:bg-(--color-background-unit-1-gray)
          transition-colors duration-300
        "
      >
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <div className="flex items-center justify-center text-primary">
            <GraduationIcon className="size-6 sm:size-7 md:size-8" />
          </div>

          <h1
            className="
              truncate
              text-sm sm:text-lg md:text-xl
              font-semibold tracking-tight
              text-typography-primary
            "
          >
            Portal Ijazah Digital
          </h1>
        </div>

        <ToggleSwitch
          isOn={theme === "dark"}
          onToggle={toggleTheme}
          ariaLabel="Toggle dark mode"
        />
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-10">
        {children}
      </main>

      <footer
        className="
          bg-dash-white
          dark:bg-(--color-background-unit-1-gray)
          transition-colors duration-300
        "
      >
        <div
          className="
            mx-auto flex max-w-7xl flex-col gap-1
            px-4 py-4
            text-center text-xs text-typography-secondary

            sm:flex-row
            sm:items-center
            sm:justify-between
            sm:px-6
            sm:text-left
          "
        >
          <p>© 2026 Portal Ijazah Digital</p>

          <p>
            Sistem verifikasi ijazah berbasis blockchain dan SHA-256.
          </p>
        </div>
      </footer>
    </div>
  );
}

function GraduationIcon({ className = "size-8" }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4.26 10.147a60.438 60.438 0 0 0-.491 6.347A48.62 48.62 0 0 1 12 20.904a48.62 48.62 0 0 1 8.232-4.41 60.46 60.46 0 0 0-.491-6.347m-15.482 0a50.636 50.636 0 0 0-2.658-.813A59.906 59.906 0 0 1 12 3.493a59.903 59.903 0 0 1 10.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0 1 12 13.489a50.702 50.702 0 0 1 7.74-3.342M6.75 15a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm0 0v-3.675A55.378 55.378 0 0 1 12 8.443m-7.007 11.55A5.981 5.981 0 0 0 6.75 15.75v-1.5"
      />
    </svg>
  );
}
