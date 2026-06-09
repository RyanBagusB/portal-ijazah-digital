import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";

import { DocumentIcon, ExternalIcon, EyeIcon } from "./icons";

export default function DiplomaDocumentCard({ data }) {
  return (
    <Card className="h-fit xl:sticky xl:top-20">
      <Card.Header bordered>
        <div className="flex items-center gap-3">
          <DocumentIcon className="size-5 text-primary" />
          <h2 className="text-lg font-bold text-typography-primary sm:text-xl">
            Dokumen Ijazah
          </h2>
        </div>
      </Card.Header>

      <Card.Body className="grid gap-5">
        <div className="flex items-center justify-center rounded-xl bg-background-gray p-7 dark:bg-(--color-background-unit-2-gray)">
          <DocumentIcon className="size-14 text-primary" />
        </div>

        <div className="min-w-0">
          <p
            title={data.document.filename}
            className="truncate text-base font-bold text-typography-primary sm:text-lg"
          >
            {data.document.filename}
          </p>

          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-typography-secondary">
            {data.document.description}
          </p>
        </div>

        <div className="grid gap-3">
          <Button variant="adaptive" fullWidth leftIcon={<EyeIcon />}>
            Lihat PDF
          </Button>

          <Button variant="secondary" fullWidth leftIcon={<ExternalIcon />}>
            Lihat Transaksi
          </Button>
        </div>
      </Card.Body>
    </Card>
  );
}
