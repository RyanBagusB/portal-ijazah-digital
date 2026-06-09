import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";

import { DocumentIcon } from "./icons";

export default function DiplomaStatusCard({
  status,
  description,
  statusVariant = "secondary",
  statusIcon,
  title = "Status Ijazah",
}) {
  return (
    <Card className="h-fit overflow-hidden">
      <Card.Body className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <DocumentIcon className="size-6 text-primary sm:size-7" />

          <div>
            <h2 className="text-lg font-bold text-typography-primary sm:text-xl">
              {title}
            </h2>

            <p className="mt-1 text-sm leading-relaxed text-typography-secondary sm:text-base">
              {description}
            </p>
          </div>
        </div>

        <div className="hidden sm:block">
          <Badge variant={statusVariant} rounded="full">
            <span className="inline-flex items-center gap-2">
              {statusIcon}
              {status || "Siap"}
            </span>
          </Badge>
        </div>
      </Card.Body>
    </Card>
  );
}
