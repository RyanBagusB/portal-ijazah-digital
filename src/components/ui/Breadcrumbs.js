import Link from "next/link";

export default function Breadcrumbs({ crumbs }) {
  return (
    <nav aria-label="breadcrumb" className="text-sm sm:text-base">
      <ol className="flex items-center flex-wrap">
        {crumbs.map((crumb, idx) => {
          const isLast = idx === crumbs.length - 1;

          return (
            <li
              key={crumb.path}
              className="flex items-center"
            >
              {idx > 0 && (
                <svg
                  className="w-4 h-4 mx-1 text-typography-secondary"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m9 18 6-6-6-6" />
                </svg>
              )}

              {isLast ? (
                <span
                  className="text-typography-secondary capitalize font-normal"
                  aria-current="page"
                >
                  {crumb.label}
                </span>
              ) : (
                <Link
                  href={crumb.path}
                  className="text-primary capitalize hover:underline focus:underline focus:outline-none"
                >
                  {crumb.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
