export default function TextInput({
  id,
  type = 'text',
  error,
  describedBy,
  required,
  ...props
}) {
  return (
    <input
      id={id}
      type={type}
      aria-invalid={!!error}
      aria-describedby={describedBy}
      aria-required={required}
      className={`
        w-full rounded-md
        px-3 py-2 text-sm
        sm:px-4 sm:py-2 sm:text-base

        text-typography-primary
        placeholder:text-typography-secondary

        border
        ${error ? 'border-typography-red' : 'border-stroke-gray'}

        transition-all duration-200 ease-in-out
        bg-dash-white dark:bg-(--color-background-unit-1-gray)

        focus:outline-none
        focus:border-primary
      `}
      {...props}
    />
  )
}
