"use client";

import { useState, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";

const QUERY_KEYS = {
  search: "q",
  sort: "s",
  order: "o",
};

export function useTableUrlState({ id, enableUrlSync }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(() => {
    if (!enableUrlSync) return "";
    return searchParams.get(`${id}-${QUERY_KEYS.search}`) || "";
  });

  const [sort, setSort] = useState(() => {
    if (!enableUrlSync) return { key: null, direction: null };
    return {
      key: searchParams.get(`${id}-${QUERY_KEYS.sort}`),
      direction: searchParams.get(`${id}-${QUERY_KEYS.order}`),
    };
  });

  const updateUrl = useCallback(
    ({ search, sortKey, sortDirection }) => {
      if (!enableUrlSync) return;

      const params = new URLSearchParams(searchParams.toString());

      if (search) params.set(`${id}-${QUERY_KEYS.search}`, search);
      else params.delete(`${id}-${QUERY_KEYS.search}`);

      if (sortKey) params.set(`${id}-${QUERY_KEYS.sort}`, sortKey);
      else params.delete(`${id}-${QUERY_KEYS.sort}`);

      if (sortDirection)
        params.set(`${id}-${QUERY_KEYS.order}`, sortDirection);
      else params.delete(`${id}-${QUERY_KEYS.order}`);

      router.replace(`?${params.toString()}`, { scroll: false });
    },
    [enableUrlSync, router, searchParams, id]
  );

  return { search, setSearch, sort, setSort, updateUrl };
}
