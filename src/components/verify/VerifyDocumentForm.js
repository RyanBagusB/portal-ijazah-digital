"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import Button from "@/components/ui/Button";

import {
  UploadCloudIcon,
  VerifyDocumentIcon,
} from "@/components/verify/VerifyIcons";

export default function VerifyDocumentForm({
  file,
  setFile,
  loading = false,
  onVerify,
}) {
  const inputRef = useRef(null);

  const previewUrl = useMemo(() => {
    if (!file) return "";

    return URL.createObjectURL(file);
  }, [file]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleSelectFile = (event) => {
    const selectedFile =
      event.target.files?.[0];

    if (!selectedFile) return;

    setFile(selectedFile);
  };

  const handleOpenFilePicker = () => {
    inputRef.current?.click();
  };

  return (
    <div className="grid gap-4">
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        className="hidden"
        onChange={handleSelectFile}
      />

      {!file ? (
        <UploadBox
          onSelectFile={
            handleOpenFilePicker
          }
        />
      ) : (
        <UploadedPreview
          file={file}
          fileUrl={previewUrl}
          onChangeFile={
            handleOpenFilePicker
          }
        />
      )}

      <p className="text-center text-sm leading-relaxed text-typography-secondary">
        Dokumen akan diproses
        menggunakan hash SHA-256
        untuk mencocokkan data
        blockchain dan metadata
        IPFS tanpa menampilkan
        file ijazah ke publik.
      </p>

      <div className="flex justify-center">
        <Button
          loading={loading}
          disabled={!file || loading}
          onClick={onVerify}
        >
          Verifikasi Dokumen
        </Button>
      </div>
    </div>
  );
}

function UploadBox({
  onSelectFile,
}) {
  return (
    <button
      type="button"
      onClick={onSelectFile}
      className="
        mx-auto flex w-full max-w-2xl
        flex-col items-center justify-center
        rounded-xl border-2 border-dashed
        border-stroke-gray
        bg-background-gray
        px-4 py-8 text-center
        transition-colors duration-200
        hover:border-primary
        hover:bg-primary/5
        dark:bg-(--color-background-unit-2-gray)
      "
    >
      <div
        className="
          flex size-12 items-center
          justify-center rounded-xl
          bg-primary/10 text-primary
          sm:size-14
        "
      >
        <UploadCloudIcon className="size-6 sm:size-7" />
      </div>

      <h3 className="mt-4 text-base font-bold text-typography-primary sm:text-lg">
        Upload Dokumen PDF
      </h3>

      <p className="mt-2 max-w-md text-sm leading-relaxed text-typography-secondary">
        Klik area ini untuk
        memilih file ijazah
        digital dalam format PDF.
      </p>
    </button>
  );
}

function UploadedPreview({
  file,
  fileUrl,
  onChangeFile,
}) {
  return (
    <div
      className="
        mx-auto w-full max-w-2xl
        overflow-hidden rounded-xl
        border border-stroke-gray
        bg-background-gray
        dark:bg-(--color-background-unit-2-gray)
      "
    >
      <PdfPreviewBox
        fileUrl={fileUrl}
      />

      <div
        className="
          flex flex-col gap-3
          border-t border-stroke-gray
          px-4 py-4
          sm:flex-row
          sm:items-center
          sm:justify-between
        "
      >
        <div className="flex min-w-0 items-center gap-3">
          <div
            className="
              flex size-10 shrink-0
              items-center justify-center
              rounded-lg bg-primary/10
              text-primary
            "
          >
            <VerifyDocumentIcon className="size-5" />
          </div>

          <div className="min-w-0">
            <p
              className="
                truncate text-sm font-bold
                text-typography-primary
                sm:text-base
              "
              title={file.name}
            >
              {file.name}
            </p>

            <p className="mt-0.5 text-xs text-typography-secondary">
              {formatFileSize(
                file.size
              )}
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="gray"
          size="sm"
          onClick={onChangeFile}
        >
          Ganti File
        </Button>
      </div>
    </div>
  );
}

function PdfPreviewBox({
  fileUrl,
  heightClassName = "h-52 sm:h-60",
  scale = 0.85,
}) {
  return (
    <PdfCanvasPreview
      fileUrl={fileUrl}
      heightClassName={
        heightClassName
      }
      scale={scale}
    />
  );
}

function PdfCanvasPreview({
  fileUrl,
  heightClassName,
  scale,
}) {
  const canvasRef = useRef(null);

  const [error, setError] =
    useState("");

  useEffect(() => {
    let cancelled = false;

    let renderTask = null;

    let loadingTask = null;

    async function renderPdf() {
      try {
        setError("");

        const response =
          await fetch(fileUrl, {
            method: "GET",
            cache: "no-store",
          });

        if (!response.ok) {
          throw new Error(
            "File PDF gagal diambil."
          );
        }

        const arrayBuffer =
          await response.arrayBuffer();

        if (cancelled) return;

        const pdfjsLib = await import(
          "pdfjs-dist/legacy/build/pdf.mjs"
        );

        pdfjsLib.GlobalWorkerOptions.workerSrc =
          new URL(
            "pdfjs-dist/legacy/build/pdf.worker.min.mjs",
            import.meta.url
          ).toString();

        loadingTask =
          pdfjsLib.getDocument({
            data: new Uint8Array(
              arrayBuffer
            ),
          });

        const pdf =
          await loadingTask.promise;

        if (cancelled) return;

        const page =
          await pdf.getPage(1);

        if (cancelled) return;

        const viewport =
          page.getViewport({
            scale,
          });

        const canvas =
          canvasRef.current;

        const context =
          canvas?.getContext("2d");

        if (
          !canvas ||
          !context ||
          cancelled
        ) {
          return;
        }

        canvas.width =
          viewport.width;

        canvas.height =
          viewport.height;

        renderTask = page.render({
          canvasContext: context,
          viewport,
        });

        await renderTask.promise;
      } catch (error) {
        if (!cancelled) {
          console.error(
            "PDF preview error:",
            error
          );

          setError(
            "Preview dokumen gagal dimuat."
          );
        }
      }
    }

    if (fileUrl) {
      void renderPdf();
    }

    return () => {
      cancelled = true;

      renderTask?.cancel?.();

      loadingTask?.destroy?.();
    };
  }, [fileUrl, scale]);

  if (error) {
    return (
      <div
        className={`flex ${heightClassName} items-center justify-center p-6 text-center`}
      >
        <p className="text-sm text-typography-secondary">
          {error}
        </p>
      </div>
    );
  }

  return (
    <div
      className={`
        flex ${heightClassName}
        items-start justify-center
        overflow-hidden
        bg-dash-white p-3
      `}
    >
      <canvas
        ref={canvasRef}
        className="
          max-h-full max-w-full
          rounded-sm shadow-sm
        "
      />
    </div>
  );
}

function formatFileSize(size) {
  const bytes = Number(size);

  if (!Number.isFinite(bytes))
    return "-";

  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(
      bytes / 1024
    ).toFixed(1)} KB`;
  }

  return `${(
    bytes /
    (1024 * 1024)
  ).toFixed(1)} MB`;
}
