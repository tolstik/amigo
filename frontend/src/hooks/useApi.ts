import { useCallback, useEffect, useRef, useState } from "react";

export interface ApiState<T> {
  data: T | null;
  error: Error | null;
  loading: boolean;
  refreshing: boolean;
  reload: () => void;
}

export interface UseApiOptions {
  enabled?: boolean;
  keepPreviousData?: boolean;
}

export function useApi<T>(
  loader: (signal: AbortSignal) => Promise<T>,
  options: UseApiOptions = {},
): ApiState<T> {
  const { enabled = true, keepPreviousData = false } = options;
  const activeLoaderRef = useRef(loader);
  const [revision, setRevision] = useState(0);
  const [state, setState] = useState<Omit<ApiState<T>, "reload">>({
    data: null,
    error: null,
    loading: enabled,
    refreshing: false,
  });

  useEffect(() => {
    if (!enabled) {
      setState((previous) => ({ ...previous, loading: false, refreshing: false }));
      return;
    }
    const controller = new AbortController();
    const loaderChanged = activeLoaderRef.current !== loader;
    activeLoaderRef.current = loader;
    setState((previous) => ({
      data: loaderChanged && !keepPreviousData ? null : previous.data,
      error: null,
      loading: (loaderChanged && !keepPreviousData) || previous.data === null,
      refreshing: (!loaderChanged || keepPreviousData) && previous.data !== null,
    }));
    loader(controller.signal)
      .then((data) => setState({ data, error: null, loading: false, refreshing: false }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const normalized = error instanceof Error ? error : new Error("Не удалось получить данные");
        setState((previous) => ({ ...previous, error: normalized, loading: false, refreshing: false }));
      });
    return () => controller.abort();
  }, [revision, loader, enabled, keepPreviousData]);

  const reload = useCallback(() => setRevision((value) => value + 1), []);
  return { ...state, reload };
}
