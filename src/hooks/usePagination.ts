import { useState, useMemo } from "react";

interface UsePaginationOptions {
  perPage?: number;
}

export function usePagination<T>(items: T[], options: UsePaginationOptions = {}) {
  const { perPage = 10 } = options;
  const [page, setPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(items.length / perPage));
  const safePage = Math.min(page, totalPages);

  const paginated = useMemo(
    () => items.slice((safePage - 1) * perPage, safePage * perPage),
    [items, safePage, perPage]
  );

  const resetPage = () => setPage(1);

  return {
    page: safePage,
    setPage,
    totalPages,
    paginated,
    resetPage,
    totalItems: items.length,
    from: items.length === 0 ? 0 : (safePage - 1) * perPage + 1,
    to: Math.min(safePage * perPage, items.length),
  };
}
