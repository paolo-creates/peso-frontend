/**
 * usePagination.js
 * Works with DRF's default pagination: { count, next, previous, results }
 */
import { useState, useEffect, useCallback } from "react";

export default function usePagination(apiFn, extraParams = {}) {
  const [items,   setItems]   = useState([]);
  const [page,    setPage]    = useState(1);
  const [count,   setCount]   = useState(0);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);
  const pageSize = extraParams.page_size || 10;

  const fetch = useCallback(async (p = 1) => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFn({ page: p, ...extraParams });
      // Handle both paginated and non-paginated responses
      if (data?.results !== undefined) {
        setItems(data.results);
        setCount(data.count || 0);
      } else if (Array.isArray(data)) {
        setItems(data);
        setCount(data.length);
      }
      setPage(p);
    } catch (err) {
      setError(err.response?.data?.detail || err.message || "Failed to load data");
    } finally {
      setLoading(false);
    }
  }, [apiFn, JSON.stringify(extraParams)]); // eslint-disable-line

  useEffect(() => { fetch(1); }, [fetch]);

  const totalPages  = Math.ceil(count / pageSize);
  const hasNext     = page < totalPages;
  const hasPrev     = page > 1;

  return {
    items, page, count, totalPages, loading, error,
    hasNext, hasPrev,
    nextPage: () => hasNext && fetch(page + 1),
    prevPage: () => hasPrev && fetch(page - 1),
    goToPage: (p) => fetch(p),
    refetch:  () => fetch(page),
  };
}
