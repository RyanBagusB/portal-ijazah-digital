"use client";

import { useRef, useCallback } from "react";
import SearchInput from "../form/fields/SearchInput";
import { useTableUrlState } from "./useTableUrlState";
import { useServerFetch } from "./useServerFetch";
import { useClientData } from "./useClientData";
import { TableHeader } from "./TableHeader";
import { TableBody } from "./TableBody";
import Card from "../Card";

export default function Table({
  id,
  title = "Table Data",
  icon,
  searchPlaceholder = "Search...",
  columns = [],
  data = [],
  loading = false,
  onFetch,
  enableUrlSync = false,
  searchable = true,
  debounceDelay = 500,
  onDebounceStart,
  footer = null,
  footerBordered = true,
}) {
  const isServerMode = typeof onFetch === "function";
  const debounceTimer = useRef(null);

  const {
    search,
    setSearch,
    sort,
    setSort,
    updateUrl,
  } = useTableUrlState({ id, enableUrlSync });

  useServerFetch({ isServerMode, onFetch, search, sort });

  const processedData = useClientData({
    isServerMode,
    data,
    columns,
    search,
    sort,
  });

  const handleSearchChange = useCallback(
    (e) => {
      const value = e.target.value;
      setSearch(value);

      updateUrl({
        search: value,
        sortKey: sort.key,
        sortDirection: sort.direction,
      });

      if (!isServerMode) return;

      onDebounceStart?.();
      clearTimeout(debounceTimer.current);

      debounceTimer.current = setTimeout(() => {
        onFetch({
          search: value,
          sortKey: sort.key,
          sortDirection: sort.direction,
        });
      }, debounceDelay);
    },
    [
      debounceDelay,
      isServerMode,
      onFetch,
      onDebounceStart,
      sort.key,
      sort.direction,
      updateUrl,
      setSearch,
    ]
  );

  const handleSort = useCallback(
    (key) => {
      let direction = "asc";

      if (sort.key === key) {
        if (sort.direction === "asc") direction = "desc";
        else if (sort.direction === "desc") direction = null;
      }

      const nextSort = {
        key: direction ? key : null,
        direction,
      };

      setSort(nextSort);

      updateUrl({
        search,
        sortKey: nextSort.key,
        sortDirection: nextSort.direction,
      });

      if (!isServerMode) return;

      onFetch({
        search,
        sortKey: nextSort.key,
        sortDirection: nextSort.direction,
      });
    },
    [
      isServerMode,
      onFetch,
      search,
      sort.key,
      sort.direction,
      updateUrl,
      setSort,
    ]
  );

  return (
    <Card className="min-w-0 overflow-hidden">
      <Card.Header
        bordered={true}
        className="
          flex flex-col items-stretch gap-2
          sm:flex-row sm:items-center sm:justify-between sm:gap-4
        "
      >
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <div className="shrink-0 text-primary">
            {icon || (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-5 w-5 sm:h-6 sm:w-6"
              >
                <circle cx="12" cy="12" r="8" />
              </svg>
            )}
          </div>

          <h2 className="min-w-0 truncate text-lg font-semibold text-typography-primary sm:text-xl">
            {title}
          </h2>
        </div>

        {searchable && (
          <SearchInput
            value={search}
            onChange={handleSearchChange}
            placeholder={searchPlaceholder || "Cari..."}
            className="w-full sm:w-60"
          />
        )}
      </Card.Header>

      <Card.Body>
        <div
          className="
            w-full min-w-0 overflow-x-auto overscroll-x-contain
            [-ms-overflow-style:none]
            scrollbar-none
            [&::-webkit-scrollbar]:hidden
          "
        >
          <table className="min-w-full border-collapse">
            <TableHeader
              columns={columns}
              sort={sort}
              onSort={handleSort}
            />

            <TableBody
              data={processedData}
              columns={columns}
              loading={loading}
              isServerMode={isServerMode}
            />
          </table>
        </div>
      </Card.Body>

      {footer && (
        <Card.Footer
          bordered={footerBordered}
          className="flex items-center justify-end"
        >
          {footer}
        </Card.Footer>
      )}
    </Card>
  );
}
