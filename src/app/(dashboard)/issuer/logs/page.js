"use client";

import { useCallback, useRef, useState } from "react";

import Badge from "@/components/ui/Badge";
import ContentWrapper from "@/layout/ContentWrapper";
import Table from "@/components/ui/table/Table";
import { useFlash } from "@/context/FlashProvider";
import { DiplomaIcon } from "@/components/issuer/students/StudentIcons";

function LogsIcon({ className = "h-7 w-7 sm:h-8 sm:w-8" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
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
    </svg>
  );
}

function HashIcon({ className = "size-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <path
        d="M9.25 4.75 7.75 19.25M16.25 4.75l-1.5 14.5M5 9h15M4 15h15"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function getResultVariant(result) {
  const value = String(result || "").toLowerCase();

  if (value === "valid") return "primary";
  if (value === "tidak valid" || value === "invalid") return "danger";

  return "gray";
}

function getMethodLabel(method) {
  const value = String(method || "").toLowerCase();

  if (value === "hash") return "Upload Dokumen";
  if (value === "nomor ijazah" || value === "diploma_number") {
    return "Nomor Ijazah";
  }

  return method || "-";
}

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

function getMainInput(log) {
  if (log.input_diploma_number) {
    return log.input_diploma_number;
  }

  return truncateText(log.input_hash);
}

function getLatestMessage(log) {
  const logs = Array.isArray(log.logs) ? log.logs : [];

  if (!logs.length) return "-";

  return logs[logs.length - 1]?.message || "-";
}

export default function IssuerLogsPage() {
  const flash = useFlash();
  const lastFetchParamsRef = useRef({});

  const [logs, setLogs] = useState([]);
  const [logsLoading, setLogsLoading] = useState(false);

  const fetchLogs = useCallback(
    async ({ search, sortKey, sortDirection } = {}) => {
      lastFetchParamsRef.current = { search, sortKey, sortDirection };
      setLogsLoading(true);

      try {
        const params = new URLSearchParams();

        if (search) params.set("q", search);
        if (sortKey) params.set("s", sortKey);
        if (sortDirection) params.set("o", sortDirection);

        const url = `/api/issuer/logs${
          params.toString() ? `?${params.toString()}` : ""
        }`;

        const response = await fetch(url, {
          method: "GET",
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Gagal mengambil log verifikasi.");
        }

        setLogs(result.verification_logs || []);
      } catch (error) {
        setLogs([]);

        flash.push({
          type: "error",
          message: error?.message || "Gagal mengambil log verifikasi.",
        });
      } finally {
        setLogsLoading(false);
      }
    },
    [flash]
  );

  console.log(logs)

  const tableData = logs.map((log) => ({
    ...log,

    verified_at: formatDateTime(log.verified_at),

    method: (
      <Badge variant="secondary" rounded="full">
        {getMethodLabel(log.method)}
      </Badge>
    ),

    result: (
      <Badge variant={getResultVariant(log.result)} rounded="full">
        {log.result || "-"}
      </Badge>
    ),

    input: (
      <span
        className="
          inline-flex max-w-55 items-center gap-2
          truncate font-semibold text-typography-primary
        "
        title={log.input_diploma_number || log.input_hash || "-"}
      >
        {log.input_diploma_number ? (
          <DiplomaIcon className="size-5 shrink-0 text-primary" />
        ) : (
          <HashIcon className="size-5 shrink-0 text-primary" />
        )}

        <span className="truncate">
          {getMainInput(log)}
        </span>
      </span>
    ),

    student_name: log.student?.full_name || "Tidak tersedia",

    student_number: log.student?.student_number || "-",

    diploma_number: log.diploma?.diploma_number || "-",

    message: (
      <span
        className="block max-w-[320px] truncate text-typography-secondary"
        title={getLatestMessage(log)}
      >
        {getLatestMessage(log)}
      </span>
    ),
  }));

  return (
    <ContentWrapper>
      <Table
        id="issuer-logs-table"
        title="Log Verifikasi"
        searchPlaceholder="Cari nama, NPM, nomor ijazah, hash, status..."
        icon={<LogsIcon />}
        columns={[
          {
            key: "verified_at",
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
            key: "input",
            label: "Input",
            sortable: false,
          },
          {
            key: "student_name",
            label: "Mahasiswa",
          },
          {
            key: "student_number",
            label: "NPM",
          },
          {
            key: "diploma_number",
            label: "Nomor Ijazah",
          },
          {
            key: "message",
            label: "Pesan",
            sortable: false,
          },
        ]}
        data={tableData}
        loading={logsLoading}
        onFetch={fetchLogs}
        enableUrlSync
        onDebounceStart={() => setLogsLoading(true)}
      />
    </ContentWrapper>
  );
}
