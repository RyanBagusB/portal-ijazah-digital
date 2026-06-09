import Card from "@/components/ui/Card";

import {
  ShieldCheckIcon,
} from "@/components/verify/VerifyIcons";

export default function VerifyHeroSection() {
  return (
    <Card>
      <Card.Body className="px-4 py-6 text-center sm:px-6 sm:py-7">
        <div
          className="
            mx-auto flex size-14 items-center justify-center
            rounded-2xl bg-primary/10 text-primary
            sm:size-16
          "
        >
          <ShieldCheckIcon className="size-7 sm:size-8" />
        </div>

        <h1
          className="
            mt-4
            text-2xl font-extrabold tracking-tight
            text-typography-primary
            sm:text-3xl
          "
        >
          Verifikasi Ijazah Digital
        </h1>

        <p
          className="
            mx-auto mt-3 max-w-2xl
            text-sm leading-relaxed
            text-typography-secondary
            sm:text-base
          "
        >
          Verifikasi keaslian ijazah melalui blockchain,
          IPFS, dan SHA-256 untuk memastikan dokumen
          tetap autentik dan tidak dimanipulasi.
        </p>
      </Card.Body>
    </Card>
  );
}
