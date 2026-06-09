"use client";

import { useEffect, useRef } from "react";

export function useServerFetch({
  isServerMode,
  onFetch,
  search,
  sort,
}) {
  const isFirstFetch = useRef(true);

  useEffect(() => {
    if (!isServerMode || !isFirstFetch.current) return;

    onFetch({
      search,
      sortKey: sort.key,
      sortDirection: sort.direction,
    });

    isFirstFetch.current = false;
  }, [isServerMode, onFetch, search, sort.key, sort.direction]);
}
