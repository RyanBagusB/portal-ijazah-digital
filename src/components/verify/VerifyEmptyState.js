import Card from "@/components/ui/Card";

import {
  AuditIcon,
  ShieldCheckIcon,
} from "@/components/verify/VerifyIcons";

export default function VerifyEmptyState() {
  return (
    <Card className="overflow-hidden">
      <Card.Body
        className="
          flex flex-col items-center
          px-5 py-10
          text-center

          sm:px-6 sm:py-12
        "
      >
        <div
          className="
            flex size-14 items-center justify-center
            rounded-2xl bg-primary/10 text-primary

            sm:size-16
          "
        >
          <ShieldCheckIcon className="size-7 sm:size-8" />
        </div>

        <h2
          className="
            mt-5
            text-lg font-bold
            text-typography-primary

            sm:text-xl
          "
        >
          Mulai Verifikasi Ijazah
        </h2>

        <p
          className="
            mt-2 max-w-2xl
            text-sm leading-relaxed
            text-typography-secondary

            sm:text-base
          "
        >
          Upload dokumen PDF atau masukkan nomor ijazah
          untuk memverifikasi keaslian dokumen melalui
          blockchain, IPFS, dan SHA-256.
        </p>

        <div
          className="
            mt-6 flex items-center gap-2
            rounded-lg border border-stroke-gray
            bg-background-gray
            px-4 py-3

            dark:bg-(--color-background-unit-2-gray)
          "
        >
          <AuditIcon className="size-4 text-primary" />

          <p
            className="
              text-xs font-medium
              text-typography-secondary

              sm:text-sm
            "
          >
            Hasil verifikasi akan muncul di sini.
          </p>
        </div>
      </Card.Body>
    </Card>
  );
}
