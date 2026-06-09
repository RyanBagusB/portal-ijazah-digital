"use client";

import { useEffect, useRef, useState } from "react";

import { useFlash } from "@/context/FlashProvider";

import Button from "@/components/ui/Button";

import DiplomaDocumentPreviewCard from "@/components/shared/diploma/DiplomaDocumentPreviewCard";
import DiplomaInfoSections from "@/components/shared/diploma/DiplomaInfoSections";
import DiplomaStatusCard from "@/components/shared/diploma/DiplomaStatusCard";

import {
  CalendarIcon,
  DocumentIcon,
  IdIcon,
  StudentIcon,
  UploadIcon,
  UserIcon,
} from "@/components/shared/diploma/icons";

import {
  createStatusNotice,
  getDiplomaStatusIcon,
  getStatusVariant,
} from "@/lib/utils/diplomaStatusUtils";

import { formatFileSize } from "@/lib/utils/fileUtils";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

function clearCanvas(canvas) {
  if (!canvas) return;

  const context = canvas.getContext("2d");

  if (!context) return;

  context.clearRect(0, 0, canvas.width, canvas.height);

  canvas.width = 0;
  canvas.height = 0;
}

export default function DiplomaUploadView({
  studentId,
  data,
  canUpload = true,
  onSuccess,
}) {
  const { push } = useFlash();

  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState({
    file: "",
    general: "",
  });

  const student = data?.student;
  const status = data?.status || student?.issuance_status;

  const disabled = !canUpload || uploading;
  const sections = getDiplomaInfoSections({ student });

  useEffect(() => {
    if (!file || !canvasRef.current) return;

    let cancelled = false;
    let renderTask = null;
    let loadingTask = null;

    async function renderPdfPreview() {
      try {
        const pdfjsLib = await import("pdfjs-dist/legacy/build/pdf.mjs");

        pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
          "pdfjs-dist/legacy/build/pdf.worker.min.mjs",
          import.meta.url
        ).toString();

        const arrayBuffer = await file.arrayBuffer();

        if (cancelled) return;

        loadingTask = pdfjsLib.getDocument({
          data: new Uint8Array(arrayBuffer),
        });

        const pdf = await loadingTask.promise;

        if (cancelled) return;

        const page = await pdf.getPage(1);

        if (cancelled) return;

        const canvas = canvasRef.current;

        if (!canvas) return;

        const context = canvas.getContext("2d");
        const containerWidth = canvas.parentElement?.clientWidth || 360;

        if (!context) return;

        const baseViewport = page.getViewport({ scale: 1 });
        const scale = containerWidth / baseViewport.width;
        const viewport = page.getViewport({ scale });

        canvas.width = viewport.width;
        canvas.height = viewport.height;

        renderTask = page.render({
          canvasContext: context,
          viewport,
        });

        await renderTask.promise;
      } catch (error) {
        if (cancelled) return;

        if (
          error?.name !== "RenderingCancelledException" &&
          error?.name !== "AbortException"
        ) {
          console.error("Gagal render preview PDF:", error);

          setErrors((prev) => ({
            ...prev,
            file: "Preview PDF gagal dimuat.",
          }));
        }
      }
    }

    void renderPdfPreview();

    return () => {
      cancelled = true;

      renderTask?.cancel?.();
      loadingTask?.destroy?.();
    };
  }, [file]);

  const handleFileChange = (event) => {
    if (!canUpload) {
      event.target.value = "";

      push({
        type: "error",
        message: "Upload ijazah tidak tersedia untuk status mahasiswa ini.",
      });

      return;
    }

    const selectedFile = event.target.files?.[0];

    setErrors({
      file: "",
      general: "",
    });

    if (!selectedFile) {
      setFile(null);
      clearCanvas(canvasRef.current);
      return;
    }

    if (selectedFile.type !== "application/pdf") {
      setFile(null);
      event.target.value = "";

      setErrors((prev) => ({
        ...prev,
        file: "File harus berformat PDF.",
      }));

      return;
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setFile(null);
      event.target.value = "";

      setErrors((prev) => ({
        ...prev,
        file: "Ukuran file maksimal 10 MB.",
      }));

      return;
    }

    setFile(selectedFile);

    push({
      type: "info",
      message: "File PDF berhasil dipilih.",
    });
  };

  const handleRemoveFile = () => {
    if (uploading) return;

    setFile(null);

    setErrors({
      file: "",
      general: "",
    });

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    clearCanvas(canvasRef.current);

    push({
      type: "info",
      message: "File berhasil dihapus.",
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!canUpload) {
      push({
        type: "error",
        message: "Upload ijazah tidak tersedia untuk status mahasiswa ini.",
      });

      return;
    }

    const nextErrors = {
      file: "",
      general: "",
    };

    if (!file) {
      nextErrors.file = "File ijazah wajib diunggah.";
      setErrors(nextErrors);
      return;
    }

    try {
      setErrors(nextErrors);
      setUploading(true);

      const formData = new FormData();

      formData.append("file", file);

      const response = await fetch(
        `/api/issuer/students/${studentId}/diploma/upload`,
        {
          method: "POST",
          body: formData,
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Gagal mengunggah ijazah.");
      }

      setFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      clearCanvas(canvasRef.current);

      await onSuccess?.(result);
    } catch (error) {
      console.error("Upload diploma error:", error);

      const message = error?.message || "Gagal mengunggah ijazah.";

      setErrors((prev) => ({
        ...prev,
        general: message,
      }));

      push({
        type: "error",
        message,
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="grid gap-6">
      <DiplomaStatusCard
        status={status}
        description="Mahasiswa belum memiliki dokumen ijazah. Upload file PDF untuk memulai proses penerbitan."
        statusVariant={getStatusVariant(status)}
        statusIcon={getDiplomaStatusIcon(status)}
      />

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <DiplomaInfoSections sections={sections} />

        <form onSubmit={handleSubmit}>
          <DiplomaDocumentPreviewCard
            title="Upload Ijazah"
            description="Unggah dokumen PDF ijazah mahasiswa"
            fileName={file?.name || "Belum ada file dipilih"}
            fileSize={
              file ? formatFileSize(file.size) : "Format PDF, maksimal 10 MB"
            }
            notice={getUploadNotice({
              canUpload,
              uploading,
              error: errors.general,
            })}
            previewContent={
              <UploadPreviewContent
                file={file}
                errors={errors}
                disabled={disabled}
                uploading={uploading}
                canvasRef={canvasRef}
                fileInputRef={fileInputRef}
                onFileChange={handleFileChange}
                onRemoveFile={handleRemoveFile}
              />
            }
            actions={
              <Button
                type="submit"
                variant="adaptive"
                fullWidth
                disabled={disabled}
                loading={uploading}
              >
                {uploading ? "Mengunggah..." : "Upload ke IPFS"}
              </Button>
            }
          />
        </form>
      </div>
    </div>
  );
}

function UploadPreviewContent({
  file,
  errors,
  disabled,
  uploading,
  canvasRef,
  fileInputRef,
  onFileChange,
  onRemoveFile,
}) {
  if (!file) {
    return (
      <label
        className={`
          flex min-h-44 flex-col items-center justify-center gap-3
          bg-background-gray p-6 text-center
          transition duration-200
          dark:bg-(--color-background-unit-2-gray)
          ${
            disabled
              ? "cursor-not-allowed opacity-60"
              : "cursor-pointer hover:bg-primary/5"
          }
        `}
      >
        <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10">
          <UploadIcon className="size-8 text-primary" />
        </div>

        <div>
          <p className="text-sm font-bold text-typography-primary">
            Klik untuk upload PDF
          </p>

          <p className="mt-1 text-xs text-typography-secondary">
            Format PDF, maksimal 10 MB
          </p>

          {errors.file && (
            <p className="mt-3 text-sm text-typography-red">{errors.file}</p>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          disabled={disabled}
          onChange={onFileChange}
        />
      </label>
    );
  }

  return (
    <div className="grid min-w-0 gap-4 bg-white dark:bg-(--color-background-unit-2-gray)">
      <div className="relative max-h-130 overflow-auto">
        <button
          type="button"
          onClick={onRemoveFile}
          disabled={uploading}
          className="
            absolute right-3 top-3 z-10 flex size-8 items-center justify-center
            rounded-full bg-dash-white text-sm font-bold
            text-typography-secondary shadow-sm transition
            hover:bg-red-500/10 hover:text-typography-red
            disabled:cursor-not-allowed disabled:opacity-60
            dark:bg-background-gray
          "
          aria-label="Hapus file"
        >
          ×
        </button>

        <canvas ref={canvasRef} className="block w-full" />
      </div>
    </div>
  );
}

function getDiplomaInfoSections({ student }) {
  return [
    {
      icon: <StudentIcon className="size-6 text-primary sm:size-7" />,
      title: "Detail Mahasiswa",
      description: "Informasi dasar mahasiswa yang akan diterbitkan ijazahnya",
      rows: [
        { icon: <UserIcon />, label: "Nama Lengkap", value: student?.full_name },
        { icon: <IdIcon />, label: "NPM", value: student?.student_number },
        { icon: <CalendarIcon />, label: "Angkatan", value: student?.entry_year },
      ],
    },
  ];
}

function getUploadNotice({ canUpload, uploading, error }) {
  if (error) {
    return createStatusNotice({
      title: "Upload ijazah gagal.",
      description: error,
      variant: "danger",
    });
  }

  if (!canUpload) {
    return createStatusNotice({
      title: "Upload ijazah tidak tersedia.",
      description:
        "Status mahasiswa saat ini tidak memenuhi syarat untuk proses upload ijazah.",
      variant: "danger",
    });
  }

  if (uploading) {
    return createStatusNotice({
      title: "File sedang diunggah ke IPFS.",
      description:
        "Mohon tunggu hingga proses upload selesai dan metadata dokumen tersimpan.",
      variant: "warning",
    });
  }

  return createStatusNotice({
    title: "Nomor ijazah dibuat otomatis oleh sistem.",
    description:
      "Upload file ijazah dalam format PDF. Nomor ijazah akan dibuat otomatis di backend.",
  });
}
