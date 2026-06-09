"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Table from "@/components/ui/table/Table";
import ContentWrapper from "@/layout/ContentWrapper";
import { useFlash } from "@/context/FlashProvider";

import {
  BlockchainIcon,
  DatabaseIcon,
  DocumentIcon,
  HashIcon,
  IdIcon,
  PublishedIcon,
  StudentIcon,
} from "@/components/shared/diploma/icons";

function formatDateTime(date) {
  if (!date) return "-";

  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsedDate);
}

function truncateText(value, start = 14, end = 10) {
  if (!value) return "-";

  const text = String(value);
  if (text.length <= start + end) return text;

  return `${text.slice(0, start)}...${text.slice(-end)}`;
}

function getStatusVariant(status) {
  const value = String(status || "").toLowerCase();

  if (value === "terbit") return "primary";
  if (value === "siap") return "secondary";
  if (value === "diproses" || value === "menerbitkan") return "warning";

  return "gray";
}

function getResultVariant(result) {
  const value = String(result || "").toLowerCase();

  if (value === "valid") return "primary";
  if (value === "tidak valid" || value === "invalid") return "danger";

  return "gray";
}

function ActivityIcon({ className = "size-6 text-primary sm:size-7" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <path
        d="M5 12h3l2-5 4 10 2-5h3"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ArrowIcon({ className = "size-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <path
        d="M5 12h14M13 6l6 6-6 6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function LightningIcon({ className = "size-6 text-primary sm:size-7" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <path
        d="m13.25 3.75-7 9h5l-1 7.5 7-9h-5l1-7.5Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function StatCard({ icon, label, value, description, variant = "primary" }) {
  return (
    <Card className="overflow-hidden">
      <Card.Body>
        <div className="flex min-w-0 items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm text-typography-secondary">{label}</p>

            <p className="mt-2 text-2xl font-bold text-typography-primary sm:text-3xl">
              {value}
            </p>

            <p className="mt-1 text-sm leading-relaxed text-typography-secondary">
              {description}
            </p>
          </div>

          <Badge variant={variant} rounded="full">
            {icon}
          </Badge>
        </div>
      </Card.Body>
    </Card>
  );
}

function InfoRow({ icon, label, value }) {
  return (
    <div
      className="
        grid min-w-0 gap-2 py-3
        sm:grid-cols-[160px_minmax(0,1fr)] sm:items-center sm:gap-5
        first:pt-0 last:pb-0
      "
    >
      <div className="flex min-w-0 items-center gap-3 text-typography-secondary">
        <span className="shrink-0 text-primary">{icon}</span>
        <span className="truncate text-sm sm:text-base">{label}</span>
      </div>

      <p
        className="
          min-w-0 wrap-break-word pl-8 text-sm font-bold text-typography-primary
          sm:pl-0 sm:text-base
        "
        title={String(value || "-")}
      >
        {value || "-"}
      </p>
    </div>
  );
}

function InfoCard({ section }) {
  return (
    <Card className="h-full overflow-hidden">
      <Card.Header bordered>
        <div className="flex items-center gap-3">
          {section.icon}

          <div>
            <h2 className="text-lg font-bold text-typography-primary sm:text-xl">
              {section.title}
            </h2>

            <p className="mt-1 text-sm font-normal leading-relaxed text-typography-secondary sm:text-base">
              {section.description}
            </p>
          </div>
        </div>
      </Card.Header>

      <Card.Body>
        {section.rows.map((row) => (
          <InfoRow
            key={row.label}
            icon={row.icon}
            label={row.label}
            value={row.value}
          />
        ))}
      </Card.Body>
    </Card>
  );
}

function QuickActionItem({ href, icon, title, description, variant = "primary" }) {
  return (
    <Link href={href} className="group block min-w-0">
      <div
        className="
          flex min-w-0 items-center gap-4 rounded-lg border border-stroke-gray
          p-4 transition-all duration-200
          hover:border-primary hover:bg-background-gray
          dark:hover:bg-(--color-background-unit-2-gray)
        "
      >
        <Badge variant={variant} rounded="full">
          {icon}
        </Badge>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-typography-primary sm:text-base">
            {title}
          </p>

          <p className="mt-1 truncate text-sm text-typography-secondary">
            {description}
          </p>
        </div>

        <ArrowIcon
          className="
            size-5 shrink-0 text-typography-secondary
            transition-all duration-200 group-hover:translate-x-1 group-hover:text-primary
          "
        />
      </div>
    </Link>
  );
}

function QuickActionCard() {
  return (
    <Card className="overflow-hidden xl:h-full">
      <Card.Header bordered>
        <div className="flex items-center gap-3">
          <LightningIcon />

          <div>
            <h2 className="text-lg font-bold text-typography-primary sm:text-xl">
              Aksi Cepat
            </h2>

            <p className="mt-1 text-sm font-normal leading-relaxed text-typography-secondary sm:text-base">
              Akses fitur utama penerbit ijazah
            </p>
          </div>
        </div>
      </Card.Header>

      <Card.Body>
        <div className="grid gap-3">
          <QuickActionItem
            href="/issuer/students"
            icon={<StudentIcon className="size-4" />}
            title="Mahasiswa"
            description="Kelola data mahasiswa"
            variant="secondary"
          />

          <QuickActionItem
            href="/issuer/publish"
            icon={<PublishedIcon className="size-4" />}
            title="Penerbitan"
            description="Terbitkan ijazah siap"
            variant="primary"
          />

          <QuickActionItem
            href="/issuer/logs"
            icon={<DocumentIcon className="size-4" />}
            title="Log Verifikasi"
            description="Lihat riwayat validasi"
            variant="gray"
          />
        </div>
      </Card.Body>
    </Card>
  );
}

export default function IssuerDashboardPage() {
  const flash = useFlash();

  const [loading, setLoading] = useState(true);
  const [dashboard, setDashboard] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      try {
        const response = await fetch("/api/issuer/dashboard", {
          method: "GET",
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Gagal mengambil dashboard issuer.");
        }

        if (!cancelled) {
          setDashboard(result);
        }
      } catch (error) {
        if (!cancelled) {
          flash.push({
            type: "error",
            message: error?.message || "Gagal mengambil dashboard issuer.",
          });
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, [flash]);

  const stats = dashboard?.stats || {
    total_students: 0,
    ready_students: 0,
    issued_diplomas: 0,
    total_verifications: 0,
  };

  const blockchainSummary = dashboard?.blockchain_summary || {
    network: "-",
    smart_contract: null,
    issuer_wallet: null,
    total_transactions: 0,
  };

  const recentStudents = dashboard?.recent_students || [];
  const recentLogs = dashboard?.recent_logs || [];

  const blockchainSection = {
    icon: <BlockchainIcon className="size-6 text-primary sm:size-7" />,
    title: "Ringkasan Blockchain",
    description: "Informasi utama pencatatan ijazah digital",
    rows: [
      {
        icon: <DatabaseIcon className="size-5" />,
        label: "Network",
        value: blockchainSummary.network,
      },
      {
        icon: <HashIcon className="size-5" />,
        label: "Smart Contract",
        value: truncateText(blockchainSummary.smart_contract),
      },
      {
        icon: <IdIcon className="size-5" />,
        label: "Issuer Wallet",
        value: truncateText(blockchainSummary.issuer_wallet),
      },
      {
        icon: <DocumentIcon className="size-5" />,
        label: "Total Transaksi",
        value: blockchainSummary.total_transactions,
      },
    ],
  };

  const recentStudentsTableData = recentStudents.map((student) => ({
    ...student,

    student: (
      <div className="min-w-0">
        <p className="truncate font-semibold text-typography-primary">
          {student.full_name}
        </p>

        <p className="mt-1 text-sm text-typography-secondary">
          {student.student_number}
        </p>
      </div>
    ),

    entry_year: (
      <span className="font-semibold text-typography-primary">
        {student.entry_year || "-"}
      </span>
    ),

    issuance_status: (
      <Badge variant={getStatusVariant(student.issuance_status)} rounded="full">
        {student.issuance_status || "-"}
      </Badge>
    ),
  }));

  const recentLogsTableData = recentLogs.map((log) => ({
    ...log,

    time: formatDateTime(log.verified_at),

    student: (
      <div className="min-w-0">
        <p className="truncate font-semibold text-typography-primary">
          {log.student?.full_name || "Tidak diketahui"}
        </p>

        <p className="mt-1 text-sm text-typography-secondary">
          {log.diploma?.diploma_number || log.input_diploma_number || "-"}
        </p>
      </div>
    ),

    result: (
      <Badge variant={getResultVariant(log.result)} rounded="full">
        {log.result || "-"}
      </Badge>
    ),

    message: (
      <span
        className="block min-w-0 max-w-80 truncate text-typography-secondary"
        title={log.message || "-"}
      >
        {log.message || "-"}
      </span>
    ),
  }));

  return (
    <ContentWrapper
      title="Dashboard Issuer"
      breadcrumbs={[
        { label: "Dashboard", href: "/issuer/dashboard" },
        { label: "Ringkasan" },
      ]}
    >
      <div className="grid min-w-0 gap-6">
        <Card className="overflow-hidden">
          <Card.Body>
            <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
              <div className="min-w-0">
                <h2 className="text-2xl font-bold text-typography-primary sm:text-3xl">
                  {loading ? "Memuat dashboard..." : "Selamat datang, Admin"}
                </h2>

                <p className="mt-2 max-w-3xl text-sm leading-relaxed text-typography-secondary sm:text-base">
                  Kelola data mahasiswa, unggah dokumen ijazah, terbitkan hash
                  ke blockchain, dan pantau seluruh aktivitas verifikasi ijazah.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
                <Link href="/issuer/students">
                  <Button
                    variant="adaptive"
                    rightIcon={<ArrowIcon />}
                    className="w-full sm:w-auto lg:w-full"
                  >
                    Kelola Mahasiswa
                  </Button>
                </Link>

                <Link href="/issuer/logs">
                  <Button
                    variant="secondary"
                    rightIcon={<ArrowIcon />}
                    className="w-full sm:w-auto lg:w-full"
                  >
                    Lihat Log Verifikasi
                  </Button>
                </Link>
              </div>
            </div>
          </Card.Body>
        </Card>

        <div className="grid min-w-0 gap-6 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            icon={<StudentIcon className="size-4" />}
            label="Total Mahasiswa"
            value={stats.total_students}
            description="Data mahasiswa terdaftar."
            variant="secondary"
          />

          <StatCard
            icon={<PublishedIcon className="size-4" />}
            label="Siap Terbit"
            value={stats.ready_students}
            description="Mahasiswa siap diproses."
            variant="warning"
          />

          <StatCard
            icon={<BlockchainIcon className="size-4" />}
            label="Sudah Terbit"
            value={stats.issued_diplomas}
            description="Ijazah tercatat blockchain."
            variant="primary"
          />

          <StatCard
            icon={<DocumentIcon className="size-4" />}
            label="Permintaan Verifikasi"
            value={stats.total_verifications}
            description="Total aktivitas verifikasi."
            variant="gray"
          />
        </div>

        <div className="grid min-w-0 items-stretch gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
          <InfoCard section={blockchainSection} />
          <QuickActionCard />
        </div>

        <div className="grid min-w-0 items-start gap-6 xl:grid-cols-2">
          <div className="min-w-0 overflow-hidden">
            <Table
              id="issuer-dashboard-recent-students-table"
              title="Mahasiswa Terbaru"
              icon={<StudentIcon />}
              columns={[
                {
                  key: "student",
                  label: "Mahasiswa",
                  sortable: false,
                },
                {
                  key: "entry_year",
                  label: "Angkatan",
                  center: true,
                },
                {
                  key: "issuance_status",
                  label: "Status",
                  center: true,
                },
              ]}
              data={recentStudentsTableData}
              loading={loading}
              enableUrlSync={false}
              searchable={false}
              footer={
                <Link href="/issuer/students">
                  <Button variant="outline" rightIcon={<ArrowIcon />}>
                    Lihat Semua Mahasiswa
                  </Button>
                </Link>
              }
            />
          </div>

          <div className="min-w-0 overflow-hidden">
            <Table
              id="issuer-dashboard-recent-logs-table"
              title="Aktivitas Verifikasi Terbaru"
              icon={<ActivityIcon />}
              columns={[
                {
                  key: "time",
                  label: "Waktu",
                },
                {
                  key: "student",
                  label: "Mahasiswa",
                  sortable: false,
                },
                {
                  key: "result",
                  label: "Hasil",
                  center: true,
                },
                {
                  key: "message",
                  label: "Pesan",
                  sortable: false,
                },
              ]}
              data={recentLogsTableData}
              loading={loading}
              enableUrlSync={false}
              searchable={false}
              footer={
                <Link href="/issuer/logs">
                  <Button variant="outline" rightIcon={<ArrowIcon />}>
                    Lihat Semua Log
                  </Button>
                </Link>
              }
            />
          </div>
        </div>
      </div>
    </ContentWrapper>
  );
}
