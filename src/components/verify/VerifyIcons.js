"use client";

function BaseIcon({ className = "size-5", children }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export function VerifyDocumentIcon({ className }) {
  return (
    <BaseIcon className={className}>
      <path
        d="M7 3.75h6.25L18 8.5v11.75H7A2 2 0 0 1 5 18.25V5.75a2 2 0 0 1 2-2Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M13 4v5h5M8 13h8M8 16h5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </BaseIcon>
  );
}

export function DiplomaNumberIcon({ className }) {
  return (
    <BaseIcon className={className}>
      <path
        d="M5 4.75h14v10.5H5V4.75Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M8 8h8M8 11h5M10 15.25v4l2-1.1 2 1.1v-4"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </BaseIcon>
  );
}

export function UploadCloudIcon({ className }) {
  return (
    <BaseIcon className={className}>
      <path
        d="M8.25 17.25H7.5a4.25 4.25 0 0 1-.55-8.46A5.75 5.75 0 0 1 18 10.25h.25a3.5 3.5 0 0 1 0 7h-1"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.75 19.25v-7m0 0-2.5 2.5m2.5-2.5 2.5 2.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </BaseIcon>
  );
}

export function CheckCircleIcon({ className }) {
  return (
    <BaseIcon className={className}>
      <path
        d="M9 12.75 11.25 15 15.5 9.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </BaseIcon>
  );
}

export function XCircleIcon({ className }) {
  return (
    <BaseIcon className={className}>
      <path
        d="m9.75 9.75 4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </BaseIcon>
  );
}

export function WarningCircleIcon({ className }) {
  return (
    <BaseIcon className={className}>
      <path
        d="M12 8v5m0 3h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </BaseIcon>
  );
}

export function StudentIcon({ className }) {
  return (
    <BaseIcon className={className}>
      <path
        d="M15.75 8.25a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.75 20a7.25 7.25 0 0 1 14.5 0"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </BaseIcon>
  );
}

export function StudentNumberIcon({ className }) {
  return (
    <BaseIcon className={className}>
      <path
        d="M7.5 4.75h9A2.25 2.25 0 0 1 18.75 7v10A2.25 2.25 0 0 1 16.5 19.25h-9A2.25 2.25 0 0 1 5.25 17V7A2.25 2.25 0 0 1 7.5 4.75Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M8.75 9h6.5M8.75 12h6.5M8.75 15h3.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </BaseIcon>
  );
}

export function CalendarIcon({ className }) {
  return (
    <BaseIcon className={className}>
      <path
        d="M7.5 3.75v2.5m9-2.5v2.5M5 9.25h14M6.75 5.75h10.5A1.75 1.75 0 0 1 19 7.5v10.75A1.75 1.75 0 0 1 17.25 20H6.75A1.75 1.75 0 0 1 5 18.25V7.5a1.75 1.75 0 0 1 1.75-1.75Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </BaseIcon>
  );
}

export function HashIcon({ className }) {
  return (
    <BaseIcon className={className}>
      <path
        d="M9.25 4.75 7.75 19.25M16.25 4.75l-1.5 14.5M5 9h15M4 15h15"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </BaseIcon>
  );
}

export function BlockchainIcon({ className }) {
  return (
    <BaseIcon className={className}>
      <path
        d="M7.5 7.5h4v4h-4v-4ZM12.5 12.5h4v4h-4v-4ZM3.5 12.5h4v4h-4v-4ZM16.5 3.5h4v4h-4v-4Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M11.5 9.5h3.5l2-2M7.5 14.5h5M9.5 11.5v1"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </BaseIcon>
  );
}

export function IPFSIcon({ className }) {
  return (
    <BaseIcon className={className}>
      <path
        d="M12 3.75 19.25 8v8L12 20.25 4.75 16V8L12 3.75Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M12 12.25 19 8M12 12.25 5 8M12 12.25v7.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </BaseIcon>
  );
}

export function WalletIcon({ className }) {
  return (
    <BaseIcon className={className}>
      <path
        d="M5.75 6.25h12.5A1.75 1.75 0 0 1 20 8v9.25A1.75 1.75 0 0 1 18.25 19H5.75A1.75 1.75 0 0 1 4 17.25V8a1.75 1.75 0 0 1 1.75-1.75Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M16.25 12.75h3.25M6.25 6.25 15 3.75"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </BaseIcon>
  );
}

export function TransactionIcon({ className }) {
  return (
    <BaseIcon className={className}>
      <path
        d="M7 8.25h10m0 0-2.25-2.25M17 8.25l-2.25 2.25M17 15.75H7m0 0L9.25 18M7 15.75l2.25-2.25"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </BaseIcon>
  );
}

export function AuditIcon({ className }) {
  return (
    <BaseIcon className={className}>
      <path
        d="M6.75 4.75h10.5A1.75 1.75 0 0 1 19 6.5v13.25l-3-1.5-3 1.5-3-1.5-3 1.5V6.5a1.75 1.75 0 0 1 1.75-1.75Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M9 9h6M9 12h6M9 15h3"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </BaseIcon>
  );
}

export function ShieldCheckIcon({ className }) {
  return (
    <BaseIcon className={className}>
      <path
        d="M12 3.75 18.5 6v5.25c0 4.25-2.65 7.25-6.5 9-3.85-1.75-6.5-4.75-6.5-9V6L12 3.75Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="m9.5 12.25 1.75 1.75 3.5-4"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </BaseIcon>
  );
}

export function DatabaseIcon({ className }) {
  return (
    <BaseIcon className={className}>
      <path
        d="M19 6.75c0 1.66-3.13 3-7 3s-7-1.34-7-3 3.13-3 7-3 7 1.34 7 3Z"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M5 6.75v5.25c0 1.66 3.13 3 7 3s7-1.34 7-3V6.75M5 12v5.25c0 1.66 3.13 3 7 3s7-1.34 7-3V12"
        stroke="currentColor"
        strokeWidth="1.8"
      />
    </BaseIcon>
  );
}

export function InfoCircleIcon({ className }) {
  return (
    <BaseIcon className={className}>
      <path
        d="M12 10.75v5M12 8h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </BaseIcon>
  );
}

export function UserIcon({ className = "size-5" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M15.75 8.25a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.75 20a7.25 7.25 0 0 1 14.5 0"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function WarningIcon({
  className = "size-5",
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M12 8.25v4.5m0 3h.01M10.29 3.86 2.82 17.5A1.75 1.75 0 0 0 4.35 20h15.3a1.75 1.75 0 0 0 1.53-2.5L13.71 3.86a1.95 1.95 0 0 0-3.42 0Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function BlockIcon({
  className = "size-5",
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        d="M4 7L12 3L20 7L12 11L4 7Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />

      <path
        d="M4 12L12 16L20 12"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />

      <path
        d="M4 17L12 21L20 17"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}
