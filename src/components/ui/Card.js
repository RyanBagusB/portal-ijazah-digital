export default function Card({ children, className = "" }) {
  return (
    <div
      className={`
        rounded-xl
        bg-dash-white dark:bg-(--color-background-unit-1-gray)
        ${className}
      `}
    >
      {children}
    </div>
  );
}

Card.Header = function CardHeader({
  children,
  className = "",
  bordered = false,
}) {
  return (
    <div
      className={`
        px-5 py-4 font-semibold
        text-typography-primary
        ${bordered ? 'border-b border-stroke-gray' : ''}
        ${className}
      `}
    >
      {children}
    </div>
  );
};

Card.Body = function CardBody({ children, className = "" }) {
  return (
    <div
      className={`
        px-5 py-4
        text-typography-primary
        ${className}
      `}
    >
      {children}
    </div>
  );
};

Card.Footer = function CardFooter({
  children,
  className = "",
  bordered = false,
}) {
  return (
    <div
      className={`
        px-5 py-3 text-sm
        text-typography-secondary
        ${bordered ? 'border-t border-stroke-gray' : ''}
        ${className}
      `}
    >
      {children}
    </div>
  );
};
