'use client'

import { useEffect, useId, useRef, useState } from 'react'

export default function Select({
  id,
  name,
  value = '',
  onChange = () => {},
  options = [],
  placeholder = 'Pilih opsi',
  error,
  describedBy,
  required = false,
  disabled = false,
  className = '',
}) {
  const reactId = useId()
  const selectId = id || `select-${reactId}`
  const listboxId = `${selectId}-listbox`

  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [usingKeyboard, setUsingKeyboard] = useState(false)

  const wrapperRef = useRef(null)
  const buttonRef = useRef(null)

  const selectedIndex = options.findIndex((option) => option.value === value)
  const selectedOption = options[selectedIndex]

  const getInitialActiveIndex = () => {
    if (selectedIndex >= 0) return selectedIndex
    if (options.length > 0) return 0
    return -1
  }

  const openListbox = () => {
    setActiveIndex(getInitialActiveIndex())
    setOpen(true)
  }

  const toggleListbox = () => {
    if (open) {
      setOpen(false)
      return
    }

    openListbox()
  }

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!wrapperRef.current?.contains(e.target)) {
        setOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const emitChange = (option) => {
    onChange({
      target: {
        name,
        value: option.value,
        type: 'select',
      },
    })
  }

  const handleSelect = (option) => {
    emitChange(option)
    setOpen(false)
    buttonRef.current?.focus()
  }

  const handleKeyDown = (e) => {
    if (disabled) return

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setUsingKeyboard(true)

      if (!open) {
        openListbox()
        return
      }

      setActiveIndex((prev) =>
        prev >= options.length - 1 ? 0 : prev + 1
      )
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault()
      setUsingKeyboard(true)

      if (!open) {
        openListbox()
        return
      }

      setActiveIndex((prev) =>
        prev <= 0 ? options.length - 1 : prev - 1
      )
    }

    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()

      if (!open) {
        openListbox()
        return
      }

      const option = options[activeIndex]
      if (option) handleSelect(option)
    }

    if (e.key === 'Escape') {
      e.preventDefault()
      setOpen(false)
      buttonRef.current?.focus()
    }
  }

  return (
    <div ref={wrapperRef} className={`relative ${className}`}>
      <input
        type="hidden"
        name={name}
        value={value || ''}
        required={required}
        aria-invalid={!!error}
      />

      <button
        ref={buttonRef}
        id={selectId}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-describedby={describedBy}
        onClick={toggleListbox}
        onKeyDown={handleKeyDown}
        className={`
          w-full rounded-md
          px-3 py-2 text-sm
          sm:px-4 sm:py-2 sm:text-base

          flex items-center justify-between gap-2

          bg-white dark:bg-(--color-background-unit-1-gray)
          text-left
          ${selectedOption ? 'text-typography-primary' : 'text-typography-secondary'}

          border
          ${error ? 'border-typography-red' : 'border-stroke-gray'}

          transition-colors duration-150

          focus:outline-none
          focus:border-primary

          disabled:cursor-not-allowed
          disabled:opacity-60
        `}
      >
        <span className="truncate">
          {selectedOption ? selectedOption.label : placeholder}
        </span>

        <svg
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className={`
            h-4 w-4 shrink-0 text-typography-secondary
            sm:h-5 sm:w-5
            transition-transform duration-150
            ${open ? 'rotate-180' : ''}
          `}
        >
          <path
            d="M5 7.5L10 12.5L15 7.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      <div
        className={`
          absolute z-50 mt-1 w-full
          overflow-hidden rounded-md
          border border-stroke-gray
          bg-white dark:bg-(--color-background-unit-1-gray)

          transition-all duration-150 ease-out

          ${open
            ? 'max-h-52 opacity-100 translate-y-0 sm:max-h-56'
            : 'pointer-events-none max-h-0 opacity-0 -translate-y-1'}
        `}
      >
        <ul
          id={listboxId}
          role="listbox"
          aria-labelledby={selectId}
          aria-activedescendant={
            open && activeIndex >= 0
              ? `${selectId}-option-${activeIndex}`
              : undefined
          }
          className="max-h-52 overflow-auto p-1 sm:max-h-56"
        >
          {options.map((option, index) => {
            const selected = option.value === value
            const active = usingKeyboard && index === activeIndex

            return (
              <li
                key={option.value}
                id={`${selectId}-option-${index}`}
                role="option"
                aria-selected={selected}
                onMouseMove={() => setUsingKeyboard(false)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => handleSelect(option)}
                className={`
                  cursor-pointer select-none rounded
                  px-3 py-2 text-sm
                  sm:px-4 sm:py-2 sm:text-base

                  transition-colors duration-100

                  ${selected
                    ? 'bg-background-gray dark:bg-(--color-background-unit-2-gray) text-typography-primary font-medium'
                    : active
                      ? 'bg-background-gray dark:bg-(--color-background-unit-2-gray) text-typography-primary'
                      : 'text-typography-primary hover:bg-background-gray dark:hover:bg-(--color-background-unit-2-gray)'}
                `}
              >
                {option.label}
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
