import Card from "@/components/ui/Card";

function Skeleton({ className = "" }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-background-gray dark:bg-(--color-background-unit-2-gray) ${className}`}
    />
  );
}

export default function StudentDiplomaSkeleton({ variant = "document" }) {
  const isEmpty = variant === "empty";

  return (
    <div className="grid gap-6">
      <StatusSkeleton />

      {isEmpty ? (
        <SkeletonInfoCard />
      ) : (
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
          <div className="grid gap-6">
            <SkeletonInfoCard />
            <SkeletonInfoCard />
          </div>

          <PreviewSkeleton />
        </div>
      )}
    </div>
  );
}

function StatusSkeleton() {
  return (
    <Card className="h-fit overflow-hidden">
      <Card.Body className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Skeleton className="size-10 rounded-full" />

          <div className="grid gap-2">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-4 w-64 max-w-full" />
          </div>
        </div>

        <Skeleton className="hidden h-8 w-28 rounded-full sm:block" />
      </Card.Body>
    </Card>
  );
}

function SkeletonInfoCard() {
  return (
    <Card className="h-fit overflow-hidden">
      <Card.Header bordered>
        <div className="flex items-center gap-3">
          <Skeleton className="size-10 rounded-full" />

          <div className="grid gap-2">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-60" />
          </div>
        </div>
      </Card.Header>

      <Card.Body>
        <SkeletonRow />
        <SkeletonRow />
        <SkeletonRow />
      </Card.Body>
    </Card>
  );
}

function PreviewSkeleton() {
  return (
    <Card className="h-fit overflow-hidden xl:sticky xl:top-20">
      <Card.Header bordered>
        <div className="flex items-center gap-3">
          <Skeleton className="size-10 rounded-full" />

          <div className="grid gap-2">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-56" />
          </div>
        </div>
      </Card.Header>

      <Card.Body className="grid gap-4">
        <Skeleton className="h-45 w-full rounded-xl" />
        <Skeleton className="h-12 w-full rounded-xl" />
        <Skeleton className="h-10 w-full rounded-xl" />
      </Card.Body>
    </Card>
  );
}

function SkeletonRow() {
  return (
    <div className="grid gap-2 py-3 sm:grid-cols-[190px_minmax(0,1fr)] sm:items-center">
      <div className="flex items-center gap-3">
        <Skeleton className="size-5 rounded-full" />
        <Skeleton className="h-4 w-28" />
      </div>

      <Skeleton className="h-4 w-full" />
    </div>
  );
}
