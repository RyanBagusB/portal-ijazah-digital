export default function Textarea({
  error,
  describedBy,
  required,
  ...props
}) {
  return (
    <textarea
      aria-invalid={!!error}
      aria-describedby={describedBy}
      aria-required={required}
      className={`
        w-full rounded-md
        pl-3 pr-2 py-2 text-sm
        sm:pl-4 sm:pr-2 sm:py-2 sm:text-base

        bg-dash-white dark:bg-(--color-background-unit-1-gray)

        text-typography-primary
        placeholder:text-typography-secondary

        border resize-none
        ${error ? 'border-typography-red' : 'border-stroke-gray'}

        transition-colors duration-200 ease-in-out

        focus:outline-none
        focus:border-primary

        overflow-y-auto
        [scrollbar-gutter:stable]
        bg-clip-padding

        scrollbar-thin
        scrollbar-track-transparent
        scrollbar-thumb-[var(--color-dash-gray)]

        [&::-webkit-scrollbar]:w-2
        sm:[&::-webkit-scrollbar]:w-3

        [&::-webkit-scrollbar-track]:bg-transparent
        [&::-webkit-scrollbar-track]:my-1

        [&::-webkit-scrollbar-thumb]:rounded-full
        [&::-webkit-scrollbar-thumb]:bg-dash-gray
        [&::-webkit-scrollbar-thumb]:border-2
        sm:[&::-webkit-scrollbar-thumb]:border-4

        [&::-webkit-scrollbar-thumb]:border-transparent
        [&::-webkit-scrollbar-thumb]:bg-clip-content

        hover:[&::-webkit-scrollbar-thumb]:bg-stroke-gray
      `}
      {...props}
    />
  )
}
