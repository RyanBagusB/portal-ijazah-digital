"use client";

import { useMemo } from "react";

export function useClientData({
  isServerMode,
  data,
  columns,
  search,
  sort,
}) {
  return useMemo(() => {
    if (isServerMode) return data;

    let result = [...data];

    if (search) {
      const keyword = search.toLowerCase();
      result = result.filter((row) =>
        columns.some((col) =>
          String(row[col.key] ?? "")
            .toLowerCase()
            .includes(keyword)
        )
      );
    }

    if (sort.key && sort.direction) {
      result.sort((a, b) => {
        const aVal = a[sort.key];
        const bVal = b[sort.key];

        if (aVal == null) return 1;
        if (bVal == null) return -1;

        if (aVal < bVal)
          return sort.direction === "asc" ? -1 : 1;
        if (aVal > bVal)
          return sort.direction === "asc" ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [isServerMode, data, columns, search, sort.key, sort.direction]);
}
