"use client";

import { useCallback, useMemo, useRef, useState } from "react";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import FormField from "@/components/ui/form/FormField";
import ContentWrapper from "@/layout/ContentWrapper";
import Table from "@/components/ui/table/Table";
import { useFlash } from "@/context/FlashProvider";

function SelectCheckbox({
  id,
  name,
  checked,
  indeterminate = false,
  onChange,
  ariaLabel,
  disabled = false,
}) {
  return (
    <div
      aria-label={ariaLabel}
      title={ariaLabel}
      className={indeterminate ? "opacity-80" : ""}
    >
      <FormField
        as="checkbox"
        id={id}
        name={name}
        checked={checked}
        disabled={disabled}
        onChange={onChange}
        aria-label={ariaLabel}
      />
    </div>
  );
}

function PublishIcon({ className = "size-5" }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      className={className}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 16.5V9.75m0 0 3 3m-3-3-3 3M6.75 19.5a4.5 4.5 0 0 1-1.41-8.775 5.25 5.25 0 0 1 10.233-2.33 3 3 0 0 1 3.758 3.848A3.752 3.752 0 0 1 18 19.5H6.75Z"
      />
    </svg>
  );
}

function TableReadyIcon({ className = "h-7 w-7 sm:h-8 sm:w-8" }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      className={className}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 12.75 11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 0 1-1.043 3.296 3.745 3.745 0 0 1-3.296 1.043A3.745 3.745 0 0 1 12 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 0 1-3.296-1.043 3.745 3.745 0 0 1-1.043-3.296A3.745 3.745 0 0 1 3 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 0 1 1.043-3.296 3.746 3.746 0 0 1 3.296-1.043A3.746 3.746 0 0 1 12 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 0 1 3.296 1.043 3.746 3.746 0 0 1 1.043 3.296A3.745 3.745 0 0 1 21 12Z"
      />
    </svg>
  );
}

function PendingIcon({ className = "size-4 sm:size-5" }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.8}
      stroke="currentColor"
      className={className}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6l4 2" />
      <circle cx="12" cy="12" r="9" />
    </svg>
  );
}

function ReadyIcon({ className = "size-4 sm:size-5" }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.8}
      stroke="currentColor"
      className={className}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 12.75 11.25 15 15 9.75"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 0 1-1.043 3.296 3.745 3.745 0 0 1-3.296 1.043A3.745 3.745 0 0 1 12 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 0 1-3.296-1.043 3.745 3.745 0 0 1-1.043-3.296A3.745 3.745 0 0 1 3 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 0 1 1.043-3.296 3.746 3.746 0 0 1 3.296-1.043A3.746 3.746 0 0 1 12 3c1.268 0 2.39-.63 3.068 1.593a3.746 3.746 0 0 1 3.296 1.043 3.746 3.746 0 0 1 1.043 3.296A3.745 3.745 0 0 1 21 12Z"
      />
    </svg>
  );
}

function FailedIcon({ className = "size-4 sm:size-5" }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.8}
      stroke="currentColor"
      className={className}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 9v4m0 4h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"
      />
    </svg>
  );
}

function getStatusVariant(status) {
  const variants = {
    Siap: "secondary",
    Gagal: "danger",
  };

  return variants[status] || "gray";
}

function getStatusIcon(status) {
  const icons = {
    Siap: <ReadyIcon />,
    Gagal: <FailedIcon />,
  };

  return icons[status] || <PendingIcon />;
}

export default function IssuerPublishPage() {
  const flash = useFlash();
  const lastFetchParamsRef = useRef({});

  const [students, setStudents] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);

  const visibleIds = useMemo(
    () => students.map((student) => student.id),
    [students]
  );

  const visibleIdSet = useMemo(() => new Set(visibleIds), [visibleIds]);

  const selectedVisibleIds = useMemo(
    () => selectedIds.filter((id) => visibleIdSet.has(id)),
    [selectedIds, visibleIdSet]
  );

  const isAllVisibleSelected =
    visibleIds.length > 0 && selectedVisibleIds.length === visibleIds.length;

  const isSomeVisibleSelected =
    selectedVisibleIds.length > 0 &&
    selectedVisibleIds.length < visibleIds.length;

  const fetchReadyStudents = useCallback(
    async ({ search, sortKey, sortDirection } = {}) => {
      lastFetchParamsRef.current = { search, sortKey, sortDirection };

      setStudentsLoading(true);

      try {
        const params = new URLSearchParams();

        if (search) params.set("q", search);
        if (sortKey) params.set("s", sortKey);
        if (sortDirection) params.set("o", sortDirection);

        const url = `/api/issuer/publish${
          params.toString() ? `?${params.toString()}` : ""
        }`;

        const response = await fetch(url, {
          method: "GET",
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Gagal mengambil data siap terbit.");
        }

        setStudents(result.students || []);
      } catch (error) {
        setStudents([]);

        flash.push({
          type: "error",
          message: error?.message || "Gagal mengambil data siap terbit.",
        });
      } finally {
        setStudentsLoading(false);
      }
    },
    [flash]
  );

  const toggleSelected = (studentId) => {
    if (publishing) return;

    setSelectedIds((current) =>
      current.includes(studentId)
        ? current.filter((id) => id !== studentId)
        : [...current, studentId]
    );
  };

  const toggleSelectAllVisible = () => {
    if (publishing || visibleIds.length === 0) return;

    setSelectedIds((current) => {
      if (isAllVisibleSelected) {
        return current.filter((id) => !visibleIdSet.has(id));
      }

      return Array.from(new Set([...current, ...visibleIds]));
    });
  };

  const handlePublish = async () => {
    if (publishing) return;

    if (selectedIds.length === 0) {
      flash.push({
        type: "error",
        message: "Pilih minimal satu data ijazah untuk dipublikasikan.",
      });

      return;
    }

    setPublishing(true);

    try {
      const response = await fetch("/api/issuer/publish", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          student_ids: selectedIds,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Gagal memproses publish data ijazah.");
      }

      const failedIds = (result.results || [])
        .filter((item) => !item.success && item.student_id)
        .map((item) => item.student_id);

      const failedCount = result.summary?.failed || 0;

      flash.push({
        type: failedCount > 0 ? "error" : "success",
        message: result.message || "Proses publish selesai.",
      });

      setSelectedIds(failedIds);

      await fetchReadyStudents(lastFetchParamsRef.current);
    } catch (error) {
      flash.push({
        type: "error",
        message: error?.message || "Gagal memproses publish data ijazah.",
      });
    } finally {
      setPublishing(false);
    }
  };

  const tableData = students.map((student) => ({
    ...student,
    select: (
      <SelectCheckbox
        id={`publish-student-${student.id}`}
        name={`publish_student_${student.id}`}
        checked={selectedIds.includes(student.id)}
        disabled={publishing}
        onChange={() => toggleSelected(student.id)}
        ariaLabel={`Pilih ${student.full_name}`}
      />
    ),
    issuance_status: (
      <Badge variant={getStatusVariant(student.issuance_status)} rounded="full">
        <span className="inline-flex items-center gap-1.5">
          {getStatusIcon(student.issuance_status)}
          {student.issuance_status}
        </span>
      </Badge>
    ),
  }));

  return (
    <ContentWrapper
      title="Penerbitan"
      actions={
        <Button
          size="lg"
          variant="adaptive"
          leftIcon={<PublishIcon />}
          onClick={handlePublish}
          disabled={publishing || studentsLoading || selectedIds.length === 0}
          loading={publishing}
          aria-label="Publish data"
          title="Publish Data"
        >
          <span className="hidden sm:inline">
            {publishing
              ? "Menerbitkan..."
              : selectedIds.length > 0
              ? `Publish Data (${selectedIds.length})`
              : "Publish Data"}
          </span>
        </Button>
      }
    >
      <Table
        id="issuer-publish-table"
        title="Daftar Siap Terbit"
        searchPlaceholder="Cari..."
        icon={<TableReadyIcon />}
        columns={[
          {
            key: "select",
            label: (
              <SelectCheckbox
                id="publish-select-all"
                name="publish_select_all"
                checked={isAllVisibleSelected}
                indeterminate={isSomeVisibleSelected}
                disabled={publishing || studentsLoading || visibleIds.length === 0}
                onChange={toggleSelectAllVisible}
                ariaLabel="Pilih semua data yang tampil"
              />
            ),
            sortable: false,
          },
          {
            key: "student_number",
            label: "NPM",
          },
          {
            key: "full_name",
            label: "Nama Lengkap",
          },
          {
            key: "entry_year",
            label: "Angkatan",
          },
          {
            key: "issuance_status",
            label: "Status",
            sortable: false,
            center: true,
          },
        ]}
        data={tableData}
        loading={studentsLoading}
        onFetch={fetchReadyStudents}
        enableUrlSync
        onDebounceStart={() => setStudentsLoading(true)}
      />
    </ContentWrapper>
  );
}
