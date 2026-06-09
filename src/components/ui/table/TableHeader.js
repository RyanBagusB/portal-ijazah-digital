"use client";

export function TableHeader({ columns, sort, onSort }) {
  const renderSortIcon = (key) => {
    const baseClass =
      "h-4 w-4 shrink-0 text-typography-secondary";

    if (sort.key !== key) {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className={baseClass}
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M8 7l4-4 4 4M16 17l-4 4-4-4"
          />
        </svg>
      );
    }

    if (sort.direction === "asc") {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className={baseClass}
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M5 15l7-7 7 7"
          />
        </svg>
      );
    }

    if (sort.direction === "desc") {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className={baseClass}
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19 9l-7 7-7-7"
          />
        </svg>
      );
    }

    return null;
  };

  return (
    <thead>
      <tr
        className="
          bg-background-gray
          dark:bg-(--color-background-unit-2-gray)
        "
      >
        {columns.map((c, index) => {
          const sortable = c.sortable !== false;

          return (
            <th
              key={c.key}
              onClick={sortable ? () => onSort(c.key) : undefined}
              className={`
                px-4 py-3 text-sm
                sm:py-3 sm:text-base

                font-semibold
                text-typography-secondary
                whitespace-nowrap

                transition-colors duration-150

                ${c.center ? "text-center" : "text-left"}

                ${
                  sortable
                    ? "cursor-pointer select-none hover:text-typography-primary"
                    : "cursor-default"
                }

                ${index === 0 ? "rounded-l-sm" : ""}
                ${index === columns.length - 1 ? "rounded-r-sm" : ""}
              `}
            >
              <div
                className={`
                  flex items-center gap-2 whitespace-nowrap

                  ${
                    c.center
                      ? "justify-center"
                      : "justify-start"
                  }
                `}
              >
                <span>{c.label}</span>

                {sortable && (
                  <span
                    className="
                      flex items-center justify-center
                      text-typography-secondary
                    "
                  >
                    {renderSortIcon(c.key)}
                  </span>
                )}
              </div>
            </th>
          );
        })}
      </tr>
    </thead>
  );
}
