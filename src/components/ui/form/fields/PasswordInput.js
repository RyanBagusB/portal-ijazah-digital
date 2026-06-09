'use client'

import { useState } from 'react'

function EyeIcon({ hidden = false }) {
  return hidden ? (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      className="h-4 w-4 sm:h-5 sm:w-5"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.4 5.2A9.8 9.8 0 0 1 12 4.9c4.6 0 8.4 2.9 10 7.1a11.7 11.7 0 0 1-3.1 4.4" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M6.1 6.7A11.2 11.2 0 0 0 2 12c1.6 4.2 5.4 7.1 10 7.1 1.1 0 2.1-.2 3.1-.5" />
    </svg>
  ) : (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      className="h-4 w-4 sm:h-5 sm:w-5"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

export default function PasswordInput({
  id,
  error,
  describedBy,
  required,
  className = '',
  ...props
}) {
  const [visible, setVisible] = useState(false)

  return (
    <div className={`relative ${className}`}>
      <input
        id={id}
        type={visible ? 'text' : 'password'}
        aria-invalid={!!error}
        aria-describedby={describedBy}
        aria-required={required}
        className={`
          w-full rounded-md
          px-3 py-2 pr-11 text-sm
          sm:px-4 sm:py-2 sm:pr-12 sm:text-base

          bg-dash-white dark:bg-(--color-background-unit-1-gray)
          text-typography-primary
          placeholder:text-typography-secondary

          border
          ${error ? 'border-typography-red' : 'border-stroke-gray'}

          transition-all duration-200 ease-in-out

          focus:outline-none
          focus:border-primary
        `}
        {...props}
      />

      <button
        type="button"
        onClick={() => setVisible((prev) => !prev)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        aria-pressed={visible}
        className="
          absolute right-2 top-1/2 -translate-y-1/2
          flex h-8 w-8 items-center justify-center
          rounded-md
          sm:right-3

          text-typography-secondary
          transition-all duration-200 ease-in-out

          hover:bg-background-gray
          hover:text-typography-primary
          dark:hover:bg-(--color-background-unit-2-gray)

          focus:outline-none
          focus:text-primary

          cursor-pointer
        "
      >
        <EyeIcon hidden={visible} />
      </button>
    </div>
  )
}
