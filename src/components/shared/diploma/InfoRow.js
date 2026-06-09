export default function InfoRow({
  icon,
  label,
  value,
  href,
  external = false,
}) {
  const displayValue = value || "-";

  return (
    <div className="grid gap-2 py-3 sm:grid-cols-[190px_minmax(0,1fr)] sm:items-center">
      <div className="flex items-center gap-3 text-sm text-typography-secondary sm:text-base">
        <span className="text-primary">{icon}</span>
        <span>{label}</span>
      </div>

      {href ? (
        <a
          href={href}
          target={external ? "_blank" : undefined}
          rel={external ? "noreferrer" : undefined}
          className="
            min-w-0 truncate text-sm font-bold
            text-typography-primary underline sm:text-base
          "
          title={displayValue}
        >
          {displayValue}
        </a>
      ) : (
        <p
          className="
            min-w-0 truncate text-sm font-bold
            text-typography-primary sm:text-base
          "
          title={displayValue}
        >
          {displayValue}
        </p>
      )}
    </div>
  );
}
