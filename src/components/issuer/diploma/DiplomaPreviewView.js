"use client";

import { useState } from "react";

import { useFlash } from "@/context/FlashProvider";

import Button from "@/components/ui/Button";

import DiplomaDocumentPreviewCard from "@/components/shared/diploma/DiplomaDocumentPreviewCard";
import DiplomaInfoSections from "@/components/shared/diploma/DiplomaInfoSections";
import DiplomaStatusCard from "@/components/shared/diploma/DiplomaStatusCard";

import {
  CalendarIcon,
  CertificateIcon,
  DatabaseIcon,
  DocumentIcon,
  HashIcon,
  IdIcon,
  StudentIcon,
  UserIcon,
} from "@/components/shared/diploma/icons";

import {
  formatFileSize,
  getDocumentFileName,
  getDocumentFileSize,
  normalizeFileUrl,
} from "@/lib/utils/fileUtils";

import {
  createStatusNotice,
  getDiplomaStatusIcon,
  getStatusVariant,
} from "@/lib/utils/diplomaStatusUtils";

export default function DiplomaPreviewView({
  studentId,
  data,
  canPublish = true,
  isPublishing = false,
  onPublish,
  onRefresh,
}) {
  const { push } = useFlash();

  const [publishing, setPublishing] = useState(false);

  const student = data?.student;
  const diploma = data?.diploma;
  const document = data?.document;

  const status = data?.status || student?.issuance_status;
  const isLoading = publishing || isPublishing;
  const disabled = !canPublish || isLoading;

  const sections = getDiplomaInfoSections({ student, diploma, document });
  const fileUrl = normalizeFileUrl(document?.file_url);

  const handlePublish = async () => {
    if (disabled || !studentId) return;

    setPublishing(true);

    try {
      const response = await fetch(
        `/api/issuer/students/${studentId}/diploma/publish`,
        { method: "POST" }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Gagal menerbitkan ijazah.");
      }

      await onPublish?.(
        result.message || "Ijazah berhasil diterbitkan ke blockchain."
      );
    } catch (error) {
      push({
        type: "error",
        message: error?.message || "Gagal menerbitkan ijazah.",
      });

      await onRefresh?.();
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="grid gap-6">
      <DiplomaStatusCard
        status={isLoading ? "Menerbitkan" : status}
        description={
          isLoading
            ? "Sistem sedang mencatat hash dokumen dan CID IPFS ke blockchain."
            : "Dokumen ijazah sudah siap untuk diterbitkan ke blockchain."
        }
        statusVariant={isLoading ? "warning" : getStatusVariant(status)}
        statusIcon={getDiplomaStatusIcon(isLoading ? "Menerbitkan" : status)}
      />

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <DiplomaInfoSections sections={sections} />

        <DiplomaDocumentPreviewCard
          title="Konfirmasi Penerbitan"
          description="Periksa dokumen sebelum dicatat ke blockchain"
          fileUrl={fileUrl}
          fileName={getDocumentFileName(document, student)}
          fileSize={formatFileSize(getDocumentFileSize(document))}
          notice={getPublishNotice({ canPublish, isLoading })}
          primaryActionLabel="Lihat Dokumen"
          secondaryActionLabel="Terbitkan"
          actions={
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
              <a
                href={fileUrl || "#"}
                target="_blank"
                rel="noreferrer"
                className={!fileUrl ? "pointer-events-none opacity-60" : ""}
              >
                <Button variant="secondary" fullWidth disabled={!fileUrl}>
                  Lihat Dokumen
                </Button>
              </a>

              <Button
                variant="adaptive"
                fullWidth
                disabled={disabled}
                loading={isLoading}
                onClick={handlePublish}
              >
                {isLoading ? "Menerbitkan..." : "Terbitkan"}
              </Button>
            </div>
          }
        />
      </div>
    </div>
  );
}

function getDiplomaInfoSections({ student, diploma, document }) {
  const fileUrl = normalizeFileUrl(document?.file_url);

  return [
    {
      icon: <StudentIcon className="size-6 text-primary sm:size-7" />,
      title: "Detail Mahasiswa",
      description: "Informasi dasar mahasiswa pemilik ijazah",
      rows: [
        {
          icon: <UserIcon />,
          label: "Nama Lengkap",
          value: student?.full_name,
        },
        {
          icon: <IdIcon />,
          label: "NPM",
          value: student?.student_number,
        },
        {
          icon: <CalendarIcon />,
          label: "Angkatan",
          value: student?.entry_year,
        },
      ],
    },
    {
      icon: <CertificateIcon className="size-6 text-primary sm:size-7" />,
      title: "Informasi Ijazah",
      description: "Data ijazah yang akan diterbitkan ke blockchain",
      rows: [
        {
          icon: <DocumentIcon />,
          label: "Nomor Ijazah",
          value: diploma?.diploma_number,
        },
        {
          icon: <HashIcon />,
          label: "Hash Dokumen",
          value: document?.file_hash || diploma?.diploma_hash,
        },
        {
          icon: <DatabaseIcon />,
          label: "IPFS CID",
          value: document?.ipfs_cid,
          href: fileUrl,
          external: true,
        },
      ],
    },
  ];
}

function getPublishNotice({ canPublish, isLoading }) {
  if (isLoading) {
    return createStatusNotice({
      title: "Proses penerbitan blockchain sedang berlangsung.",
      description:
        "Mohon tunggu hingga proses pencatatan hash dokumen dan CID IPFS selesai.",
      variant: "warning",
    });
  }

  if (!canPublish) {
    return createStatusNotice({
      title: "Penerbitan blockchain tidak tersedia.",
      description:
        "Status mahasiswa saat ini tidak memenuhi syarat untuk proses penerbitan ke blockchain.",
      variant: "danger",
    });
  }

  return createStatusNotice({
    title: "Dokumen siap diterbitkan.",
    description:
      "Setelah diterbitkan, hash dokumen dan CID IPFS akan dicatat ke blockchain sebagai bukti integritas dokumen.",
  });
}
