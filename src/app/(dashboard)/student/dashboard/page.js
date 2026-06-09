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
  PublishedIcon,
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

function getResultVariant(result) {
  const value = String(result || "").toLowerCase();

  if (value === "valid") return "primary";
  if (value === "tidak valid" || value === "invalid") return "danger";

  return "gray";
}

function getStatusLabel(status, canVerify) {
  if (canVerify) return "Ijazah Sudah Terbit";

  const value = String(status || "").trim();
  return value ? `Ijazah ${value}` : "Ijazah Belum Tersedia";
}

function getHeroDescription(canVerify) {
  if (canVerify) {
    return "Ijazah Anda telah diterbitkan, tersimpan pada IPFS, dan tercatat pada blockchain untuk menjaga integritas dokumen.";
  }

  return "Ijazah Anda belum dapat diverifikasi karena belum diterbitkan atau masih dalam proses penerbitan.";
}

function ShieldIcon({ className = "size-6 text-primary sm:size-7" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <path
        d="M12 4.75 18.25 7v4.75c0 3.7-2.45 6.45-6.25 7.5-3.8-1.05-6.25-3.8-6.25-7.5V7L12 4.75Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="m9.25 12.25 1.75 1.75 3.75-4"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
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

export default function StudentDashboardPage() {
  const flash = useFlash();

  const [loading, setLoading] = useState(true);
  const [dashboard, setDashboard] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      try {
        const response = await fetch("/api/student/dashboard", {
          method: "GET",
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Gagal mengambil dashboard.");
        }

        if (!cancelled) {
          setDashboard(result);
        }
      } catch (error) {
        if (!cancelled) {
          flash.push({
            type: "error",
            message: error?.message || "Gagal mengambil dashboard.",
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

  const student = dashboard?.student;
  const stats = dashboard?.stats || {
    total: 0,
    valid: 0,
    invalid: 0,
  };

  const recentLogs = dashboard?.recent_logs || [];
  const canVerify = !!dashboard?.can_verify;
  const status = dashboard?.status;

  const recentLogsTableData = recentLogs.map((log) => ({
    ...log,

    time: formatDateTime(log.verified_at),

    method: (
      <Badge variant="secondary" rounded="full">
        {log.method || "-"}
      </Badge>
    ),

    result: (
      <Badge variant={getResultVariant(log.result)} rounded="full">
        {log.result || "-"}
      </Badge>
    ),

    message: (
      <span
        className="block min-w-0 max-w-105 truncate text-typography-secondary"
        title={log.message || "-"}
      >
        {log.message || "-"}
      </span>
    ),
  }));

  return (
    <ContentWrapper
      title="Dashboard Mahasiswa"
      breadcrumbs={[
        { label: "Dashboard", href: "/student/dashboard" },
        { label: "Ringkasan" },
      ]}
    >
      <div className="grid min-w-0 gap-6">
        <Card className="overflow-hidden">
          <Card.Body>
            <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
              <div className="min-w-0">
                <div className="mb-4 inline-flex">
                  <Badge
                    variant={canVerify ? "primary" : "warning"}
                    rounded="full"
                  >
                    {getStatusLabel(status, canVerify)}
                  </Badge>
                </div>

                <h2 className="text-2xl font-bold text-typography-primary sm:text-3xl">
                  {loading
                    ? "Memuat dashboard..."
                    : `Selamat datang, ${student?.full_name || "Mahasiswa"}`}
                </h2>

                <p className="mt-2 max-w-3xl text-sm leading-relaxed text-typography-secondary sm:text-base">
                  {getHeroDescription(canVerify)}
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
                <Link href="/student/diploma">
                  <Button
                    variant="adaptive"
                    rightIcon={<ArrowIcon />}
                    className="w-full sm:w-auto lg:w-full"
                  >
                    Lihat Ijazah
                  </Button>
                </Link>

                <Link href={canVerify ? "/" : "#"}>
                  <Button
                    variant="secondary"
                    rightIcon={<ArrowIcon />}
                    disabled={!canVerify}
                    className="w-full sm:w-auto lg:w-full"
                  >
                    Verifikasi Ijazah
                  </Button>
                </Link>
              </div>
            </div>
          </Card.Body>
        </Card>

        <div className="grid min-w-0 gap-6 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            icon={<BlockchainIcon className="size-4" />}
            label="Status Blockchain"
            value={canVerify ? "Tercatat" : "Belum"}
            description={
              canVerify
                ? "Hash dokumen tersedia di blockchain."
                : "Ijazah belum tercatat di blockchain."
            }
            variant={canVerify ? "primary" : "gray"}
          />

          <StatCard
            icon={<ActivityIcon className="size-4" />}
            label="Total Verifikasi"
            value={stats.total}
            description="Total pengecekan pada ijazah ini."
            variant="secondary"
          />

          <StatCard
            icon={<PublishedIcon className="size-4" />}
            label="Valid"
            value={stats.valid}
            description="Verifikasi berhasil dan sesuai."
            variant="primary"
          />

          <StatCard
            icon={<ShieldIcon className="size-4" />}
            label="Tidak Valid"
            value={stats.invalid}
            description="Percobaan verifikasi tidak sesuai."
            variant="danger"
          />
        </div>

        <div className="min-w-0 overflow-hidden">
          <Table
            id="student-dashboard-recent-logs-table"
            title="Aktivitas Verifikasi Terbaru"
            icon={<ActivityIcon />}
            columns={[
              {
                key: "time",
                label: "Waktu",
              },
              {
                key: "method",
                label: "Metode",
                center: true,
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
              <Link href="/student/diploma">
                <Button variant="outline" rightIcon={<ArrowIcon />}>
                  Lihat Semua Riwayat
                </Button>
              </Link>
            }
          />
        </div>
      </div>
    </ContentWrapper>
  );
}
