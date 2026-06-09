"use client";

import { useEffect, useRef, useState } from "react";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";

import {
  formatFileSize,
  getDocumentFileName,
  getIPFSFileUrl,
} from "@/lib/utils/fileUtils";
import { getDocumentFileSize } from "@/lib/utils/studentDiplomaUtils";

import DiplomaDetailCard from "./DiplomaDetailCard";
import DiplomaStorageCard from "./DiplomaStorageCard";

export default function DiplomaIssuedView({ data, isIssued = false }) {
  const student = data?.student;
  const document = data?.document;

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
      <div className="grid min-w-0 gap-6">
        <DiplomaDetailCard data={data} isIssued={isIssued} />
        <DiplomaStorageCard data={data} isIssued={isIssued} />
      </div>

      <DocumentPreviewCard student={student} document={document} />
    </div>
  );
}

function DocumentPreviewCard({ student, document }) {
  const fileName = getDocumentFileName(document, student);
  const fileUrl = normalizeFileUrl(
    document?.file_url || getIPFSFileUrl(document?.ipfs_cid)
  );
  const fileSize = formatFileSize(getDocumentFileSize(document));

  return (
    <Card className="h-fit min-w-0 overflow-hidden xl:sticky xl:top-20">
      <Card.Header bordered>
        <div className="flex items-center gap-3">
          <FileIcon className="size-6 text-primary sm:size-7" />

          <div>
            <h2 className="text-lg font-bold text-typography-primary sm:text-xl">
              Preview Dokumen
            </h2>

            <p className="mt-1 text-sm font-normal leading-relaxed text-typography-secondary sm:text-base">
              Pratinjau halaman pertama ijazah
            </p>
          </div>
        </div>
      </Card.Header>

      <Card.Body className="grid min-w-0 gap-4">
        <div className="overflow-hidden rounded-xl border border-stroke-gray bg-background-gray dark:bg-(--color-background-unit-2-gray)">
          {fileUrl ? (
            <PdfFirstPagePreview fileUrl={fileUrl} />
          ) : (
            <div className="flex h-45 flex-col items-center justify-center p-6 text-center">
              <FileIcon className="size-12 text-typography-secondary" />

              <p className="mt-4 text-sm font-semibold text-typography-primary sm:text-base">
                Preview belum tersedia
              </p>

              <p className="mt-2 text-sm text-typography-secondary">
                Dokumen ijazah belum memiliki URL file.
              </p>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          <FileIcon className="size-8 shrink-0 text-primary" />

          <div className="min-w-0">
            <p
              className="truncate text-sm font-bold text-typography-primary sm:text-base"
              title={fileName}
            >
              {fileName}
            </p>

            <p className="mt-1 text-xs text-typography-secondary sm:text-sm">
              {fileSize}
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
          <a
            href={fileUrl || "#"}
            target="_blank"
            rel="noreferrer"
            className={!fileUrl ? "pointer-events-none opacity-60" : ""}
          >
            <Button variant="secondary" fullWidth disabled={!fileUrl}>
              Lihat PDF
            </Button>
          </a>

          <a
            href={fileUrl || "#"}
            target="_blank"
            rel="noreferrer"
            className={!fileUrl ? "pointer-events-none opacity-60" : ""}
          >
            <Button variant="gray" fullWidth disabled={!fileUrl}>
              Buka di IPFS
            </Button>
          </a>
        </div>
      </Card.Body>
    </Card>
  );
}

function PdfFirstPagePreview({ fileUrl }) {
  const canvasRef = useRef(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    let renderTask = null;
    let loadingTask = null;

    async function renderPdf() {
      try {
        setError("");

        const response = await fetch(fileUrl, {
          method: "GET",
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("File PDF gagal diambil.");
        }

        const arrayBuffer = await response.arrayBuffer();

        if (cancelled) return;

        const pdfjsLib = await import("pdfjs-dist/legacy/build/pdf.mjs");

        pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
          "pdfjs-dist/legacy/build/pdf.worker.min.mjs",
          import.meta.url
        ).toString();

        loadingTask = pdfjsLib.getDocument({
          data: new Uint8Array(arrayBuffer),
        });

        const pdf = await loadingTask.promise;

        if (cancelled) return;

        const page = await pdf.getPage(1);

        if (cancelled) return;

        const viewport = page.getViewport({
          scale: 0.85,
        });

        const canvas = canvasRef.current;
        const context = canvas?.getContext("2d");

        if (!canvas || !context || cancelled) return;

        canvas.width = viewport.width;
        canvas.height = viewport.height;

        renderTask = page.render({
          canvasContext: context,
          viewport,
        });

        await renderTask.promise;
      } catch (error) {
        if (!cancelled) {
          console.error("PDF preview error:", error);
          setError("Preview dokumen gagal dimuat.");
        }
      }
    }

    void renderPdf();

    return () => {
      cancelled = true;

      renderTask?.cancel?.();
      loadingTask?.destroy?.();
    };
  }, [fileUrl]);

  if (error) {
    return (
      <div className="flex h-45 items-center justify-center p-6 text-center">
        <p className="text-sm text-typography-secondary">{error}</p>
      </div>
    );
  }

  return (
    <div className="flex h-45 items-start justify-center overflow-hidden bg-dash-white">
      <canvas
        ref={canvasRef}
        className="max-h-full max-w-full rounded-sm shadow-sm"
      />
    </div>
  );
}

function normalizeFileUrl(url) {
  if (!url) return null;

  const cleanUrl = url.replace(/\/$/, "");

  if (cleanUrl.startsWith("http://") || cleanUrl.startsWith("https://")) {
    return cleanUrl;
  }

  return `https://${cleanUrl}`;
}

function FileIcon({ className = "size-5" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v5h5" />
    </svg>
  );
}
