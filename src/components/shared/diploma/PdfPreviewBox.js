"use client";

import { useEffect, useRef, useState } from "react";

import { FileIcon } from "./icons";

export default function PdfPreviewBox({
  fileUrl,
  emptyTitle = "Preview belum tersedia",
  emptyDescription = "Dokumen belum memiliki URL file.",
  heightClassName = "h-45",
  scale = 0.85,
}) {
  if (!fileUrl) {
    return (
      <div className={`flex ${heightClassName} flex-col items-center justify-center p-6 text-center`}>
        <FileIcon className="size-12 text-typography-secondary" />

        <p className="mt-4 text-sm font-semibold text-typography-primary sm:text-base">
          {emptyTitle}
        </p>

        <p className="mt-2 text-sm text-typography-secondary">
          {emptyDescription}
        </p>
      </div>
    );
  }

  return <PdfCanvasPreview fileUrl={fileUrl} heightClassName={heightClassName} scale={scale} />;
}

function PdfCanvasPreview({ fileUrl, heightClassName, scale }) {
  const canvasRef = useRef(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    let renderTask = null;
    let loadingTask = null;

    async function renderPdf() {
      try {
        setError("");

        const response = await fetch(fileUrl, { method: "GET", cache: "no-store" });
        if (!response.ok) throw new Error("File PDF gagal diambil.");

        const arrayBuffer = await response.arrayBuffer();
        if (cancelled) return;

        const pdfjsLib = await import("pdfjs-dist/legacy/build/pdf.mjs");

        pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
          "pdfjs-dist/legacy/build/pdf.worker.min.mjs",
          import.meta.url
        ).toString();

        loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) });

        const pdf = await loadingTask.promise;
        if (cancelled) return;

        const page = await pdf.getPage(1);
        if (cancelled) return;

        const viewport = page.getViewport({ scale });
        const canvas = canvasRef.current;
        const context = canvas?.getContext("2d");

        if (!canvas || !context || cancelled) return;

        canvas.width = viewport.width;
        canvas.height = viewport.height;

        renderTask = page.render({ canvasContext: context, viewport });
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
  }, [fileUrl, scale]);

  if (error) {
    return (
      <div className={`flex ${heightClassName} items-center justify-center p-6 text-center`}>
        <p className="text-sm text-typography-secondary">{error}</p>
      </div>
    );
  }

  return (
    <div className={`flex ${heightClassName} items-start justify-center overflow-hidden bg-dash-white`}>
      <canvas ref={canvasRef} className="max-h-full max-w-full rounded-sm shadow-sm" />
    </div>
  );
}
