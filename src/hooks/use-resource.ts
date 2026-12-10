"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface State<T> {
  key: string | null;
  data?: T;
  error?: unknown;
}

/**
 * Load async data for a key. Re-fetches when `key` changes or `reload()` is called;
 * keeps the previous data visible while the next request runs. `key = null` skips loading.
 */
export function useResource<T>(key: string | null, fetcher: () => Promise<T>) {
  const [state, setState] = useState<State<T>>({ key: null });
  const [version, setVersion] = useState(0);
  const fetcherRef = useRef(fetcher);
  const requestKey = key === null ? null : `${key}#${version}`;

  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  useEffect(() => {
    if (requestKey === null) return;
    let cancelled = false;
    fetcherRef.current().then(
      (data) => !cancelled && setState({ key: requestKey, data }),
      (error) => !cancelled && setState((prev) => ({ key: requestKey, data: prev.data, error })),
    );
    return () => {
      cancelled = true;
    };
  }, [requestKey]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);

  return {
    data: state.data,
    error: state.key === requestKey ? state.error : undefined,
    loading: requestKey !== null && state.key !== requestKey,
    reload,
  };
}
