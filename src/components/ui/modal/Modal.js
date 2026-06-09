"use client";

import { useEffect, useState } from "react";
import Card from "../Card";

const ANIMATION_DURATION = 180;

export default function Modal({
  open,
  onClose,
  onAfterClose,
  children,
  size = "md",
}) {
  const [shouldRender, setShouldRender] = useState(open);

  useEffect(() => {
    if (open) {
      queueMicrotask(() => {
        setShouldRender(true);
      });

      return;
    }

    if (!shouldRender) return;

    const timeout = setTimeout(() => {
      setShouldRender(false);
      document.body.style.overflow = "";
      onAfterClose?.();
    }, ANIMATION_DURATION);

    return () => clearTimeout(timeout);
  }, [open, shouldRender, onAfterClose]);

  useEffect(() => {
    if (!shouldRender) return;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = "";
    };
  }, [shouldRender]);

  useEffect(() => {
    if (!shouldRender) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose?.();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [shouldRender, onClose]);

  if (!shouldRender) return null;

  const sizeClass = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-lg",
    xl: "max-w-xl",
  };

  return (
    <div
      className={`
        fixed inset-0 z-50
        flex items-center justify-center
        px-4
      `}
      role="dialog"
      aria-modal="true"
    >
      <style jsx global>{`
        @keyframes modalOverlayIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes modalOverlayOut {
          from {
            opacity: 1;
          }
          to {
            opacity: 0;
          }
        }

        @keyframes modalContentIn {
          from {
            opacity: 0;
            transform: scale(0.97) translateY(6px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }

        @keyframes modalContentOut {
          from {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
          to {
            opacity: 0;
            transform: scale(0.97) translateY(6px);
          }
        }
      `}</style>

      <div
        className={`
          absolute inset-0
          bg-dash-black/40
          dark:bg-background-gray/80
          ${
            open
              ? "animate-[modalOverlayIn_180ms_ease-out]"
              : "animate-[modalOverlayOut_180ms_ease-in_forwards]"
          }
        `}
        onClick={onClose}
      />

      <Card
        className={`
          relative w-full ${sizeClass[size] || sizeClass.md}
          shadow-popover
          ${
            open
              ? "animate-[modalContentIn_180ms_ease-out]"
              : "animate-[modalContentOut_180ms_ease-in_forwards]"
          }
        `}
      >
        {children}
      </Card>
    </div>
  );
}
