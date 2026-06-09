"use client";

import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";

import {
  AuditIcon,
  BlockchainIcon,
  BlockIcon,
  CheckCircleIcon,
  DatabaseIcon,
  DiplomaNumberIcon,
  HashIcon,
  IPFSIcon,
  ShieldCheckIcon,
  UserIcon,
  WarningIcon,
  XCircleIcon,
} from "@/components/verify/VerifyIcons";

import {
  formatDate,
} from "@/lib/utils/fileUtils";

import {
  formatTimestamp,
  getCheckIconVariant,
  getVerificationMeta,
  truncateHash,
} from "@/lib/utils/verifyUtils";

export default function VerifyResultSection({
  result,
}) {
  const meta =
    getVerificationMeta(result);

  const student =
    result?.offchain?.student;

  const diploma =
    result?.offchain?.diploma;

  const blockchain =
    result?.blockchain;

  return (
    <div className="grid gap-5">
      <Card>
        <Card.Body className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <ShieldCheckIcon className="size-6 shrink-0 text-primary sm:size-7" />

            <div>
              <h2 className="text-lg font-bold text-typography-primary sm:text-xl">
                {meta.title}
              </h2>

              <p className="mt-1 text-sm leading-relaxed text-typography-secondary sm:text-base">
                {result?.message ||
                  meta.description}
              </p>
            </div>
          </div>

          <Badge
            variant={
              meta.badgeVariant
            }
            rounded="full"
          >
            {meta.badge}
          </Badge>
        </Card.Body>
      </Card>

      <div className="grid gap-5 xl:grid-cols-2">
        <InfoCard
          title="Data Mahasiswa"
          description="Metadata mahasiswa dari database."
          icon={
            <UserIcon className="size-6 text-primary" />
          }
          rows={[
            {
              icon: (
                <UserIcon className="size-4" />
              ),
              label:
                "Nama Lengkap",
              value:
                student?.full_name,
            },

            {
              icon: (
                <ShieldCheckIcon className="size-4" />
              ),
              label: "NPM",
              value:
                student?.student_number,
            },

            {
              icon: (
                <AuditIcon className="size-4" />
              ),
              label:
                "Angkatan",
              value:
                student?.entry_year,
            },
          ]}
        />

        <InfoCard
          title="Data Ijazah"
          description="Informasi ijazah dan hash dokumen."
          icon={
            <DiplomaNumberIcon className="size-6 text-primary" />
          }
          rows={[
            {
              icon: (
                <DiplomaNumberIcon className="size-4" />
              ),
              label:
                "Nomor Ijazah",
              value:
                diploma?.diploma_number,
            },

            {
              icon: (
                <AuditIcon className="size-4" />
              ),
              label:
                "Tanggal Terbit",
              value:
                formatDate(
                  diploma?.issue_date
                ),
            },

            {
              icon: (
                <HashIcon className="size-4" />
              ),
              label:
                "Hash Ijazah",
              value:
                truncateHash(
                  diploma?.diploma_hash
                ),
            },
          ]}
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <InfoCard
          title="Detail Blockchain"
          description="Data blockchain hasil verifikasi."
          icon={
            <BlockchainIcon className="size-6 text-primary" />
          }
          rows={[
            {
              icon: (
                <IPFSIcon className="size-4" />
              ),
              label:
                "CID Blockchain",
              value:
                truncateHash(
                  blockchain?.cid,
                  14,
                  12
                ),
            },

            {
              icon: (
                <ShieldCheckIcon className="size-4" />
              ),
              label:
                "Issuer",
              value:
                truncateHash(
                  blockchain?.issuer
                ),
            },

            {
              icon: (
                <AuditIcon className="size-4" />
              ),
              label:
                "Timestamp",
              value:
                formatTimestamp(
                  blockchain?.timestamp
                ),
            },

            {
              icon: (
                <HashIcon className="size-4" />
              ),
              label:
                "Transaction Hash",
              value:
                truncateHash(
                  blockchain?.tx_hash
                ),
              href:
                blockchain?.transaction_url,
            },

            {
              icon: (
                <BlockIcon className="size-4" />
              ),
              label:
                "Block Number",
              value:
                blockchain?.block_number,
            },

            {
              icon: (
                <DatabaseIcon className="size-4" />
              ),
              label:
                "Contract Address",
              value:
                truncateHash(
                  blockchain?.contract_address
                ),
              href:
                blockchain?.contract_url,
            },
          ]}
        />

        <VerificationChecksCard
          checks={
            result?.checks || []
          }
        />
      </div>
    </div>
  );
}

function InfoCard({
  title,
  description,
  icon,
  rows,
}) {
  return (
    <Card className="h-fit overflow-hidden">
      <Card.Header bordered>
        <div className="flex items-center gap-3">
          {icon}

          <div>
            <h2 className="text-lg font-bold text-typography-primary sm:text-xl">
              {title}
            </h2>

            <p className="mt-1 text-sm leading-relaxed text-typography-secondary sm:text-base">
              {description}
            </p>
          </div>
        </div>
      </Card.Header>

      <Card.Body>
        {rows.map((row) => (
          <InfoRow
            key={row.label}
            icon={row.icon}
            label={row.label}
            value={row.value}
            href={row.href}
          />
        ))}
      </Card.Body>
    </Card>
  );
}

function InfoRow({
  icon,
  label,
  value,
  href,
}) {
  const displayValue =
    value ||
    "Metadata tidak tersedia";

  return (
    <div className="grid gap-2 py-3 sm:grid-cols-[170px_minmax(0,1fr)] sm:items-center">
      <div className="flex items-center gap-3 text-sm text-typography-secondary sm:text-base">
        <span className="text-primary">
          {icon}
        </span>

        <span>{label}</span>
      </div>

      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noreferrer"
          title={displayValue}
          className="
            min-w-0 truncate text-sm font-bold
            text-typography-primary underline underline-offset-4
            hover:opacity-80 sm:text-base
          "
        >
          {displayValue}
        </a>
      ) : (
        <p
          className="min-w-0 truncate text-sm font-bold text-typography-primary sm:text-base"
          title={displayValue}
        >
          {displayValue}
        </p>
      )}
    </div>
  );
}

function VerificationChecksCard({
  checks = [],
}) {
  return (
    <Card className="h-fit overflow-hidden">
      <Card.Header bordered>
        <div className="flex items-center gap-3">
          <AuditIcon className="size-6 text-primary sm:size-7" />

          <div>
            <h2 className="text-lg font-bold text-typography-primary sm:text-xl">
              Audit Verifikasi
            </h2>

            <p className="mt-1 text-sm leading-relaxed text-typography-secondary sm:text-base">
              Ringkasan pemeriksaan
              hasil verifikasi.
            </p>
          </div>
        </div>
      </Card.Header>

      <Card.Body className="grid gap-3">
        {checks.map((check) => {
          const meta =
            getCheckIconVariant(
              check
            );

          return (
            <div
              key={check.key}
              className="
                rounded-xl border border-stroke-gray
                bg-background-gray p-4
                dark:bg-(--color-background-unit-2-gray)
              "
            >
              <div className="flex gap-3">
                <CheckIcon meta={meta} />

                <div>
                  <p className="text-sm font-bold text-typography-primary sm:text-base">
                    {check.label}
                  </p>

                  <p className="mt-1 text-sm leading-relaxed text-typography-secondary">
                    {check.message}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </Card.Body>
    </Card>
  );
}

function CheckIcon({ meta }) {
  if (
    meta.variant ===
    "warning"
  ) {
    return (
      <WarningIcon
        className={`size-5 shrink-0 ${meta.className}`}
      />
    );
  }

  if (
    meta.variant ===
    "danger"
  ) {
    return (
      <XCircleIcon
        className={`size-5 shrink-0 ${meta.className}`}
      />
    );
  }

  return (
    <CheckCircleIcon
      className={`size-5 shrink-0 ${meta.className}`}
    />
  );
}
