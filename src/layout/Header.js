"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import Button from "../components/ui/Button";
import ToggleSwitch from "../components/ui/ToggleSwitch";
import { useTheme } from "../context/ThemeProvider";
import { useFlash } from "../context/FlashProvider";

export default function Header({ collapsed, setCollapsed, role }) {
  const { theme, toggleTheme } = useTheme();
  const flash = useFlash();
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [loadingLogout, setLoadingLogout] = useState(false);

  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const getLogoutRedirectPath = () => {
    if (role === "issuer") {
      return "/auth/issuer/login";
    }

    return "/auth/login";
  };

  const handleLogout = async () => {
    if (loadingLogout) return;

    setLoadingLogout(true);

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        flash.push({
          type: "error",
          message: "Logout gagal. Silakan coba lagi.",
        });

        return;
      }

      setOpen(false);

      flash.push({
        type: "success",
        message: "Logout berhasil.",
      });

      router.replace(getLogoutRedirectPath());
      router.refresh();
    } catch {
      flash.push({
        type: "error",
        message: "Terjadi kesalahan saat logout.",
      });
    } finally {
      setLoadingLogout(false);
    }
  };

  return (
    <header
      className="
        flex items-center justify-between sm:justify-end
        sticky top-0 z-10 p-2
        bg-dash-white dark:bg-(--color-background-unit-1-gray)
        text-typography-primary
        transition-all duration-300 ease-in-out
      "
    >
      <div
        role="presentation"
        aria-hidden="true"
        className="
          absolute hidden sm:flex left-0 -bottom-full
          w-15 h-15 rounded-full bg-transparent
          shadow-[-28px_-28px_0_var(--color-dash-white)]
          dark:shadow-[-28px_-28px_0_var(--color-background-unit-1-gray)]
          transition-all duration-300 ease-in-out
        "
      />

      <button
        type="button"
        onClick={() => setCollapsed(!collapsed)}
        aria-label="Toggle sidebar"
        className="
          sm:hidden p-2 rounded-lg cursor-pointer
          text-typography-primary
          transition-colors duration-200
          hover:text-primary
          focus:outline-none focus-visible:text-primary
        "
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="size-6"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth="1.5"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
          />
        </svg>
      </button>

      <div className="flex items-center gap-2 p-1">
        <ToggleSwitch
          isOn={theme === "dark"}
          onToggle={toggleTheme}
          ariaLabel="Toggle dark mode"
        />

        <div ref={dropdownRef} className="relative">
          <button
            type="button"
            aria-label="Open profile menu"
            aria-expanded={open}
            onClick={() => setOpen((current) => !current)}
            className="
              flex items-center justify-center
              rounded-full cursor-pointer
              text-background-gray dark:text-typography-primary
              transition-all duration-200 ease-in-out
              hover:text-primary hover:scale-105
              focus:outline-none focus-visible:text-primary
            "
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="
                size-8 sm:size-9
                transition-transform duration-300 ease-in-out
              "
            >
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M18.685 19.097A9.723 9.723 0 0 0 21.75 12c0-5.385-4.365-9.75-9.75-9.75S2.25 6.615 2.25 12a9.723 9.723 0 0 0 3.065 7.097A9.716 9.716 0 0 0 12 21.75a9.716 9.716 0 0 0 6.685-2.653Zm-12.54-1.285A7.486 7.486 0 0 1 12 15a7.486 7.486 0 0 1 5.855 2.812A8.224 8.224 0 0 1 12 20.25a8.224 8.224 0 0 1-5.855-2.438ZM15.75 9a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z"
              />
            </svg>
          </button>

          <div
            className={`
              absolute right-0 mt-2 w-48 origin-top-right
              overflow-hidden
              z-50
              transition-all duration-200 ease-out

              ${
                open
                  ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
                  : "opacity-0 scale-95 -translate-y-2 pointer-events-none"
              }
            `}
          >
            <Button
              type="button"
              variant="danger"
              size="lg"
              fullWidth
              loading={loadingLogout}
              onClick={handleLogout}
              leftIcon={
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="size-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="1.5"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6A2.25 2.25 0 0 0 5.25 5.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9"
                  />
                </svg>
              }
              className="rounded-lg"
            >
              {loadingLogout ? "Keluar..." : "Logout"}
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
