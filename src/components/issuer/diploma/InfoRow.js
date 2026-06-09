export default function InfoRow({ icon, label, value }) {
  return (
    <div className="grid gap-2 py-3 sm:grid-cols-[180px_minmax(0,1fr)] sm:items-start sm:gap-5">
      <div className="flex items-center gap-3 text-typography-secondary">
        <span className="shrink-0 text-primary">{icon}</span>
        <p className="text-sm font-medium">{label}</p>
      </div>

      <p
        title={value}
        className="min-w-0 truncate text-sm font-semibold text-typography-primary sm:text-base"
      >
        {value}
      </p>
    </div>
  );
}
