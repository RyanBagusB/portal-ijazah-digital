export default function InputGroup({
  label,
  htmlFor,
  required,
  helperText,
  error,
  children,
  helperId,
  errorId,
}) {
  return (
    <div className="space-y-1 sm:space-y-1.5">
      {label && (
        <label
          htmlFor={htmlFor}
          className="
            block
            text-sm sm:text-base
            font-medium
            tracking-tight
            text-typography-primary
          "
        >
          {label}
          {required && (
            <span className="ml-1 text-typography-red">*</span>
          )}
        </label>
      )}

      <div className="space-y-1 sm:space-y-1.5">
        {children}

        {helperText && !error && (
          <p
            id={helperId}
            className="
              text-xs sm:text-sm
              leading-relaxed
              tracking-normal
              text-typography-secondary
            "
          >
            {helperText}
          </p>
        )}

        {error && (
          <p
            id={errorId}
            role="alert"
            className="
              text-xs sm:text-sm
              leading-relaxed
              tracking-normal
              text-typography-red
            "
          >
            {error}
          </p>
        )}
      </div>
    </div>
  )
}
