import {
  DiplomaNumberIcon,
  VerifyDocumentIcon,
} from "@/components/verify/VerifyIcons";

export default function VerifyTabs({
  method,
  setMethod,
}) {
  return (
    <div
      className="
        inline-flex w-full rounded-lg
        bg-background-gray p-0.5

        dark:bg-(--color-background-unit-2-gray)
      "
    >
      <TabButton
        active={method === "document"}
        onClick={() => setMethod("document")}
        icon={<VerifyDocumentIcon className="size-4" />}
        mobileTitle="Upload"
        desktopTitle="Upload Dokumen"
      />

      <TabButton
        active={method === "number"}
        onClick={() => setMethod("number")}
        icon={<DiplomaNumberIcon className="size-4" />}
        mobileTitle="Nomor"
        desktopTitle="Nomor Ijazah"
      />
    </div>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  mobileTitle,
  desktopTitle,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        flex flex-1 items-center justify-center gap-1.5
        rounded-md px-2 py-2
        text-xs font-semibold

        transition-all duration-200

        sm:gap-2
        sm:px-3
        sm:py-2.5
        sm:text-sm

        ${
          active
            ? `
              bg-dash-white
              text-primary
              shadow-card

              dark:bg-(--color-background-unit-1-gray)
            `
            : `
              text-typography-secondary
              hover:text-typography-primary
            `
        }
      `}
    >
      <span className="shrink-0">
        {icon}
      </span>

      <span className="sm:hidden">
        {mobileTitle}
      </span>

      <span className="hidden sm:inline">
        {desktopTitle}
      </span>
    </button>
  );
}
