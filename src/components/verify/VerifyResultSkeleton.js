import Card from "@/components/ui/Card";

export default function VerifyResultSkeleton() {
  return (
    <div className="grid gap-5">
      <StatusSkeleton />

      <div className="grid gap-5 xl:grid-cols-2">
        <InfoSkeleton />
        <InfoSkeleton />
        <InfoSkeleton />
        <ChecksSkeleton />
      </div>
    </div>
  );
}

function StatusSkeleton() {
  return (
    <Card className="overflow-hidden">
      <Card.Body className="p-4 sm:p-5">
        <div className="flex gap-4">
          <div
            className="
              size-14 animate-pulse
              rounded-2xl bg-background-gray

              dark:bg-(--color-background-unit-2-gray)
            "
          />

          <div className="min-w-0 flex-1">
            <div
              className="
                h-5 w-44 animate-pulse rounded-md
                bg-background-gray

                dark:bg-(--color-background-unit-2-gray)
              "
            />

            <div
              className="
                mt-3 h-4 w-full animate-pulse rounded-md
                bg-background-gray

                dark:bg-(--color-background-unit-2-gray)
              "
            />

            <div
              className="
                mt-2 h-4 w-2/3 animate-pulse rounded-md
                bg-background-gray

                dark:bg-(--color-background-unit-2-gray)
              "
            />
          </div>
        </div>
      </Card.Body>
    </Card>
  );
}

function InfoSkeleton() {
  return (
    <Card className="overflow-hidden">
      <Card.Header bordered>
        <div className="flex items-center gap-3">
          <div
            className="
              size-10 animate-pulse rounded-xl
              bg-background-gray

              dark:bg-(--color-background-unit-2-gray)
            "
          />

          <div className="min-w-0 flex-1">
            <div
              className="
                h-5 w-36 animate-pulse rounded-md
                bg-background-gray

                dark:bg-(--color-background-unit-2-gray)
              "
            />

            <div
              className="
                mt-2 h-4 w-52 animate-pulse rounded-md
                bg-background-gray

                dark:bg-(--color-background-unit-2-gray)
              "
            />
          </div>
        </div>
      </Card.Header>

      <Card.Body className="grid gap-4">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="
              h-12 animate-pulse rounded-xl
              bg-background-gray

              dark:bg-(--color-background-unit-2-gray)
            "
          />
        ))}
      </Card.Body>
    </Card>
  );
}

function ChecksSkeleton() {
  return (
    <Card className="overflow-hidden">
      <Card.Header bordered>
        <div className="flex items-center gap-3">
          <div
            className="
              size-10 animate-pulse rounded-xl
              bg-background-gray

              dark:bg-(--color-background-unit-2-gray)
            "
          />

          <div className="min-w-0 flex-1">
            <div
              className="
                h-5 w-40 animate-pulse rounded-md
                bg-background-gray

                dark:bg-(--color-background-unit-2-gray)
              "
            />

            <div
              className="
                mt-2 h-4 w-56 animate-pulse rounded-md
                bg-background-gray

                dark:bg-(--color-background-unit-2-gray)
              "
            />
          </div>
        </div>
      </Card.Header>

      <Card.Body className="grid gap-3">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="
              h-20 animate-pulse rounded-xl
              bg-background-gray

              dark:bg-(--color-background-unit-2-gray)
            "
          />
        ))}
      </Card.Body>
    </Card>
  );
}
