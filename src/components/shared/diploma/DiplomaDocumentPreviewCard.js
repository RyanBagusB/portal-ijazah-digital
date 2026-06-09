import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";

import PdfPreviewBox from "./PdfPreviewBox";
import { FileIcon } from "./icons";
import { useFlash } from "@/context/FlashProvider";

export default function DiplomaDocumentPreviewCard({
  title = "Preview Dokumen",
  description = "Pratinjau halaman pertama ijazah",
  fileName = "Dokumen belum tersedia",
  fileSize = "-",
  fileUrl,
  notice,
  previewContent,
  fileInfoContent,
  actions,
  emptyDescription = "Dokumen ijazah belum memiliki URL file.",
  primaryActionLabel = "Lihat Dokumen",
  secondaryActionLabel = "Unduh Dokumen",
}) {
  const { push } = useFlash();
  const handleDownload = () => {
    push({
      type: "success",
      message: "Download dokumen ijazah dimulai.",
    });

    window.open(
      "/api/student/diploma/download",
      "_blank"
    );
  };

  return (
    <Card className="h-fit overflow-hidden xl:sticky xl:top-20">
      <Card.Header bordered>
        <div className="flex items-center gap-3">
          <FileIcon className="size-6 text-primary sm:size-7" />

          <div>
            <h2 className="text-lg font-bold text-typography-primary sm:text-xl">
              {title}
            </h2>

            <p className="mt-1 text-sm font-normal leading-relaxed text-typography-secondary sm:text-base">
              {description}
            </p>
          </div>
        </div>
      </Card.Header>

      <Card.Body className="grid gap-4">
        {notice && (
          <div className={notice.className}>
            <p className="text-sm font-semibold text-typography-primary sm:text-base">
              {notice.title}
            </p>

            <p className="mt-2 text-sm leading-relaxed text-typography-secondary">
              {notice.description}
            </p>
          </div>
        )}

        <div className="overflow-hidden rounded-xl border border-stroke-gray bg-background-gray dark:bg-(--color-background-unit-2-gray)">
          {previewContent || (
            <PdfPreviewBox
              fileUrl={fileUrl}
              emptyDescription={emptyDescription}
            />
          )}
        </div>

        {fileInfoContent || (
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
        )}

        {actions || (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
            <a
              href={fileUrl || "#"}
              target="_blank"
              rel="noreferrer"
              className={!fileUrl ? "pointer-events-none opacity-60" : ""}
            >
              <Button variant="secondary" fullWidth disabled={!fileUrl}>
                {primaryActionLabel}
              </Button>
            </a>

            <Button onClick={handleDownload} variant="gray" fullWidth disabled={!fileUrl}>
              {secondaryActionLabel}
            </Button>
          </div>
        )}
      </Card.Body>
    </Card>
  );
}
