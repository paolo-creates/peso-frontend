/**
 * useApi.js
 * Generic hook for any API call: provides data, loading, error, and a refetch fn.
 *
 * Usage:
 *   const { data, loading, error, refetch } = useApi(jobsService.list, { status:"active" });
 */
import { useState, useEffect, useCallback, useRef } from "react";

export default function useApi(apiFn, params = null, options = {}) {
  const { immediate = true, onSuccess, onError } = options;

  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(immediate);
  const [error,   setError]   = useState(null);

  // Keep stable reference to avoid infinite loops
  const paramsRef = useRef(params);
  paramsRef.current = params;

  const execute = useCallback(async (overrideParams) => {
    setLoading(true);
    setError(null);
    try {
      const arg = overrideParams !== undefined ? overrideParams : paramsRef.current;
      const result = arg !== null ? await apiFn(arg) : await apiFn();
      setData(result);
      onSuccess?.(result);
      return result;
    } catch (err) {
      const msg = err.response?.data?.detail
        || err.response?.data?.message
        || err.message
        || "Something went wrong";
      setError(msg);
      onError?.(err);
      return null;
    } finally {
      setLoading(false);
    }
  }, [apiFn]); // eslint-disable-line

  useEffect(() => {
    if (immediate) execute();
  }, []); // eslint-disable-line

  return { data, loading, error, refetch: execute };
}
