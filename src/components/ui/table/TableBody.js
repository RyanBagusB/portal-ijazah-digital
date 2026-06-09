"use client";

export function TableBody({
  data,
  columns,
  loading,
  isServerMode,
}) {
  if (loading && isServerMode) {
    return (
      <tbody>
        <tr>
          <td
            colSpan={columns.length}
            className="
              px-4 py-8 text-center text-sm
              sm:px-9 sm:py-10 sm:text-base
              text-typography-secondary
            "
          >
            Loading...
          </td>
        </tr>
      </tbody>
    );
  }

  if (data.length === 0) {
    return (
      <tbody>
        <tr>
          <td
            colSpan={columns.length}
            className="
              px-4 py-8 text-center text-sm
              sm:px-9 sm:py-10 sm:text-base
              text-typography-secondary
            "
          >
            No Data
          </td>
        </tr>
      </tbody>
    );
  }

  return (
    <tbody>
      {data.map((row, i) => (
        <tr
          key={i}
          className="
            transition-colors duration-150
            hover:bg-transparent
          "
        >
          {columns.map((c) => (
            <td
              key={c.key}
              className={`
                px-4 py-3 text-sm
                sm:text-base
                text-typography-primary
                whitespace-nowrap

                ${
                  c.center
                    ? "text-center"
                    : "text-left"
                }
              `}
            >
              {c.center ? (
                <div className="flex justify-center">
                  {row[c.key]}
                </div>
              ) : (
                row[c.key]
              )}
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  );
}
