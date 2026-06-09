export default function SearchInput({
  value,
  onChange,
  placeholder = 'Search...',
  error,
  describedBy,
  required,
  className = '',
  ...props
}) {
  return (
    <div className={`relative ${className}`}>
      <svg
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        className="
          pointer-events-none
          absolute left-3 top-1/2
          h-4 w-4 -translate-y-1/2
          text-typography-secondary
          sm:left-4
        "
      >
        <circle cx="9" cy="9" r="6" />
        <path d="M13.5 13.5L17 17" strokeLinecap="round" />
      </svg>

      <input
        type="search"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        aria-invalid={!!error}
        aria-describedby={describedBy}
        aria-required={required}
        className={`
          font-normal
          w-full rounded-md
          pl-9 pr-3 py-2 text-sm
          sm:pl-10 sm:pr-4 sm:text-base

          text-typography-primary
          placeholder:text-typography-secondary

          border
          ${error ? 'border-typography-red' : 'border-stroke-gray'}

          bg-dash-white dark:bg-(--color-background-unit-1-gray)

          transition-all duration-200 ease-in-out

          focus:outline-none
          focus:border-primary
        `}
        {...props}
      />
    </div>
  )
}
