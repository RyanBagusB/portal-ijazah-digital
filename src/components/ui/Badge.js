"use client";

export default function Badge({
  children,
  variant = "primary",
  size = "md",
  rounded = "sm",
  fullWidth = false,
  className = "",
}) {
  const variantClass = {
    primary: `
      bg-accent-green
      text-dash-white
    `,

    secondary: `
      bg-accent-blue
      text-dash-white
    `,

    warning: `
      bg-accent-yellow
      text-dash-white
    `,

    danger: `
      bg-accent-salmon
      text-dash-white
    `,

    gray: `
      bg-accent-gray
      text-dash-white
    `,

    adaptive: `
      bg-accent-gray
      text-dash-white

      dark:bg-accent-green
    `,

    outline: `
      border border-accent-gray
      bg-transparent
      text-typography-primary
    `,
  };

  const sizeClass = {
    sm: "px-2 py-1 text-xs",
    md: "px-3 py-1 text-xs sm:text-sm",
    lg: "px-4 py-2 text-sm",
  };

  const roundedClass = {
    sm: "rounded-sm",
    md: "rounded-md",
    full: "rounded-full",
  };

  return (
    <span
      className={`
        inline-flex items-center justify-center
        font-semibold
        tracking-normal
        leading-none
        whitespace-nowrap

        ${fullWidth ? "w-full" : "w-fit"}

        ${variantClass[variant] || variantClass.primary}
        ${sizeClass[size] || sizeClass.md}
        ${roundedClass[rounded] || roundedClass.sm}

        ${className}
      `}
    >
      {children}
    </span>
  );
}
