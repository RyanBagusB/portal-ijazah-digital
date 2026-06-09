"use client";

export default function Button({
  children,
  type = "button",
  variant = "primary",
  size = "md",
  fullWidth = false,
  loading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  className = "",
  "aria-label": ariaLabel,
  ...props
}) {
  const isDisabled = disabled || loading;

  const variantClass = {
    primary: `
      bg-accent-green
      text-dash-white
      hover:opacity-90
    `,

    secondary: `
      bg-accent-blue
      text-dash-white
      hover:opacity-90
    `,

    warning: `
      bg-accent-yellow
      text-dash-white
      hover:opacity-90
    `,

    danger: `
      bg-accent-salmon
      text-dash-white
      hover:opacity-90
    `,

    gray: `
      bg-accent-gray
      text-dash-white
      hover:opacity-90
    `,

    adaptive: `
      bg-accent-gray
      text-dash-white
      hover:opacity-90

      dark:bg-accent-green
    `,


    outline: `
      border-2 border-accent-gray
      bg-transparent
      text-typography-primary
      hover:bg-background-gray
      dark:hover:bg-(--color-background-unit-2-gray)
    `,
  };

  const sizeClass = {
    sm: "px-3 py-2 text-xs sm:text-sm",
    md: "px-3.5 py-2 text-sm sm:px-4 sm:py-2.5 sm:text-base",
    lg: "px-2 py-2 text-sm sm:px-5 sm:py-3 sm:text-base",
  };

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-disabled={isDisabled}
      aria-busy={loading || undefined}
      aria-label={ariaLabel}
      className={`
        inline-flex items-center justify-center gap-0 sm:gap-2
        rounded-sm

        font-semibold
        tracking-normal
        leading-none
        whitespace-nowrap

        cursor-pointer

        transition-all duration-200 ease-in-out

        focus:outline-none
        focus-visible:ring-2
        focus-visible:ring-primary
        focus-visible:ring-offset-2
        focus-visible:ring-offset-dash-white
        dark:focus-visible:ring-offset-(--color-background-unit-1-gray)

        disabled:cursor-not-allowed
        disabled:opacity-60

        ${fullWidth ? "w-full" : ""}
        ${variantClass[variant] || variantClass.primary}
        ${sizeClass[size] || sizeClass.md}
        ${className}
      `}
      {...props}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="
            h-4 w-4 animate-spin rounded-full
            border-2 border-current border-t-transparent
          "
        />
      )}

      {!loading && leftIcon && (
        <span
          aria-hidden="true"
          className="shrink-0"
        >
          {leftIcon}
        </span>
      )}

      {children && (
        <span className="truncate">
          {children}
        </span>
      )}

      {!loading && rightIcon && (
        <span
          aria-hidden="true"
          className="shrink-0"
        >
          {rightIcon}
        </span>
      )}
    </button>
  );
}
