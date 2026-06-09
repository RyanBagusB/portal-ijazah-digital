import {
  FailedIcon,
  PendingIcon,
  PublishedIcon,
  PublishingIcon,
  ReadyIcon,
} from "@/components/shared/diploma/icons";

export function getStatusVariant(status) {
  const variants = {
    "Belum Siap": "gray",
    Siap: "secondary",
    Menerbitkan: "warning",
    Terbit: "primary",
    Gagal: "danger",
  };

  return variants[status] || "gray";
}

export function getDiplomaStatusIcon(status, className = "size-4") {
  const icons = {
    "Belum Siap": <PendingIcon className={className} />,
    Siap: <ReadyIcon className={className} />,
    Menerbitkan: <PublishingIcon className={className} />,
    Terbit: <PublishedIcon className={className} />,
    Gagal: <FailedIcon className={className} />,
  };

  return icons[status] || <PendingIcon className={className} />;
}

export function getDiplomaProcessingMeta(status) {
  const meta = {
    Siap: { description: "Ijazah Anda sedang menunggu penerbitan blockchain" },
    Menerbitkan: { description: "Ijazah Anda sedang dicatat ke blockchain" },
    Gagal: { description: "Penerbitan ijazah mengalami kendala" },
  };

  return meta[status] || meta.Siap;
}

export function createStatusNotice({
  title,
  description,
  variant = "primary",
}) {
  const variants = {
    primary: "rounded-xl bg-primary/10 p-4",
    secondary: "rounded-xl bg-secondary/10 p-4",
    warning: "rounded-xl bg-accent-yellow/10 p-4",
    danger: "rounded-xl bg-accent-salmon/10 p-4",
    gray: "rounded-xl bg-background-gray p-4",
  };

  return {
    title,
    description,
    className: variants[variant] || variants.primary,
  };
}
