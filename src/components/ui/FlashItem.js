"use client";

import { useEffect, useState, useRef, useCallback } from "react";

const typeStyles = {
  success: {
    border: "border-accent-green",
    iconBg: "bg-accent-green",
    iconColor: "text-dash-white",
    title: "Success",
    titleColor: "text-typography-primary",
  },
  error: {
    border: "border-typography-red",
    iconBg: "bg-typography-red",
    iconColor: "text-dash-white",
    title: "Error",
    titleColor: "text-typography-red",
  },
  info: {
    border: "border-accent-blue",
    iconBg: "bg-accent-blue",
    iconColor: "text-dash-white",
    title: "Info",
    titleColor: "text-typography-primary",
  },
  warning: {
    border: "border-accent-yellow",
    iconBg: "bg-accent-yellow",
    iconColor: "text-dash-white",
    title: "Warning",
    titleColor: "text-typography-primary",
  },
};

export default function FlashItem({ msg, onRemove }) {
  const { id, message, type = "success", duration } = msg;

  const [stage, setStage] = useState("enter");

  const timerRef = useRef(null);
  const startTimeRef = useRef(null);
  const progressRef = useRef(1);
  const remainingRef = useRef(duration);
  const barRef = useRef(null);

  const startTimer = useCallback(
    (time) => {
      startTimeRef.current = Date.now();

      if (barRef.current) {
        barRef.current.style.transition = "none";
        barRef.current.style.transformOrigin = "left";
        barRef.current.style.transform = `scaleX(${progressRef.current})`;
        void barRef.current.offsetWidth;
        barRef.current.style.transition = `transform ${time}ms linear`;
        requestAnimationFrame(() => {
          barRef.current.style.transform = "scaleX(0)";
        });
      }

      timerRef.current = setTimeout(() => onRemove(id), time);
    },
    [id, onRemove]
  );

  const pauseTimer = () => {
    clearTimeout(timerRef.current);
    if (!startTimeRef.current) return;

    const elapsed = Date.now() - startTimeRef.current;
    remainingRef.current = Math.max(0, remainingRef.current - elapsed);

    if (barRef.current) {
      const style = getComputedStyle(barRef.current);
      const matrix = style.transform;
      let scaleX = 1;
      if (matrix && matrix !== "none") {
        const match = matrix.match(/matrix\(([^,]+),/);
        scaleX = match ? parseFloat(match[1]) : scaleX;
      }
      progressRef.current = scaleX;
      barRef.current.style.transition = "none";
      barRef.current.style.transform = `scaleX(${scaleX})`;
    }
  };

  const resumeTimer = () => {
    if (remainingRef.current <= 0) {
      if (barRef.current) barRef.current.style.transform = "scaleX(0)";
      return;
    }

    if (barRef.current) {
      barRef.current.style.transition = "none";
      barRef.current.style.transformOrigin = "left";
      barRef.current.style.transform = `scaleX(${progressRef.current})`;
      void barRef.current.offsetWidth;
      barRef.current.style.transition = `transform ${remainingRef.current}ms linear`;
      requestAnimationFrame(() => {
        barRef.current.style.transform = "scaleX(0)";
      });
    }

    startTimeRef.current = Date.now();
    timerRef.current = setTimeout(() => onRemove(id), remainingRef.current);
  };

  useEffect(() => {
    const t = setTimeout(() => setStage("enter-done"), 20);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (duration > 0 && stage === "enter-done") {
      startTimer(remainingRef.current);
    }
    return () => clearTimeout(timerRef.current);
  }, [duration, stage, startTimer]);

  const stateClass =
    stage === "enter"
      ? "opacity-0 translate-y-3 scale-[0.95]"
      : "opacity-100 translate-y-0 scale-100";

  const styles = typeStyles[type] || typeStyles.success;

  return (
    <div
      onMouseEnter={pauseTimer}
      onMouseLeave={resumeTimer}
      className={`
        relative bg-dash-white dark:bg-(--color-background-unit-1-gray) shadow-card rounded-lg pr-6 sm:pr-8 pl-4 sm:pl-6 py-4 sm:py-5
        border-l-4 sm:border-l-6 ${styles.border} overflow-hidden min-w-60 sm:min-w-96
        transition-all duration-300 ease-out
        ${stateClass}
      `}
    >
      <div className="flex items-center gap-x-3 sm:gap-x-4">
        <div className={`${styles.iconBg} p-1.5 sm:p-1.5 rounded-full ${styles.iconColor}`}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className="w-5 h-5 sm:w-6 sm:h-6"
          >
            {type === "success" && (
              <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
            )}
            {type === "error" && (
              <path strokeLinecap="round" strokeLinejoin="round" d="M18 6L6 18M6 6l12 12" />
            )}
            {type === "info" && (
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6l4 2" />
            )}
            {type === "warning" && (
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6l4 2" />
            )}
          </svg>
        </div>

        <div className="flex flex-col text-sm sm:text-lg">
          <span className={`font-bold ${styles.titleColor}`}>{styles.title}</span>
          <span className="text-typography-secondary text-xs sm:text-base">{message}</span>
        </div>

        <button onClick={() => onRemove(id)} className="cursor-pointer ml-auto">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className="w-4 h-4 sm:w-6 sm:h-6"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {duration > 0 && (
        <div
          ref={barRef}
          className="absolute bottom-0 left-0 h-1"
          style={{
            width: "100%",
            backgroundColor:
              type === "success"
                ? "var(--color-accent-green)"
                : type === "error"
                ? "var(--color-typography-red)"
                : type === "info"
                ? "var(--color-accent-blue)"
                : type === "warning"
                ? "var(--color-accent-yellow)"
                : "var(--color-accent-green)",
            transformOrigin: "left",
            transform: "scaleX(1)",
          }}
        />
      )}
    </div>
  );
}
