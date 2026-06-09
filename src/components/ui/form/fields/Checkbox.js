export default function Checkbox({
  id,
  name,
  label,
  checked = false,
  onChange = () => {},
  required = false,
  disabled = false,
  className = '',
  ...props
}) {
  return (
    <div className={`flex items-center gap-2.5 sm:gap-2 ${className}`}>
      <input
        id={id}
        name={name}
        type="checkbox"
        checked={checked}
        onChange={onChange}
        required={required}
        disabled={disabled}
        aria-checked={checked}
        className="peer sr-only"
        {...props}
      />

      <label
        htmlFor={id}
        aria-hidden="true"
        className="
          flex h-6 w-6 sm:h-5 sm:w-5 shrink-0 items-center justify-center
          rounded-sm
          border border-stroke-gray
          bg-dash-white dark:bg-(--color-background-unit-2-gray)

          cursor-pointer
          transition-all duration-150

          peer-checked:border-primary
          peer-checked:bg-primary

          peer-focus-visible:ring-2
          peer-focus-visible:ring-primary
          peer-focus-visible:ring-offset-2
          peer-focus-visible:ring-offset-dash-white
          dark:peer-focus-visible:ring-offset-(--color-background-unit-2-gray)

          peer-disabled:cursor-not-allowed
          peer-disabled:opacity-60
        "
      >
        {checked && (
          <svg
            className="h-4 w-4 sm:h-3.5 sm:w-3.5 text-white"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M5 13l4 4L19 7"
            />
          </svg>
        )}
      </label>

      {label && (
        <label
          htmlFor={id}
          className="
            cursor-pointer select-none
            text-sm sm:text-sm leading-6
            text-typography-secondary

            peer-checked:text-typography-primary
            peer-disabled:cursor-not-allowed
            peer-disabled:opacity-60
          "
        >
          {label}
        </label>
      )}
    </div>
  )
}
