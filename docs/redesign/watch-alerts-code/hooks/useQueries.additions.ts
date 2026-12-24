// Goes into hooks/useQueries.ts. `useQueries` and `UseQueryResult` join the
// imports from '@tanstack/react-query', `StockHistory` the ones from '@/types'.
import { useQueries, useQuery, type UseQueryResult } from '@tanstack/react-query';
import { queryKeys } from '@/hooks/useQueries';
import { alertService } from '@/services/notificationService';
import { stockService } from '@/services/stockService';
import { useAuthStore } from '@/stores/authStore';
import type { StockHistory } from '@/types';

const LIVE_REFETCH_MS = 60_000; // already there
const WATCH_REFETCH_MS = 2 * 60_000;

/**
 * Asking for the alarms is what makes the server check them. Pages that show
 * them ask every minute; `watch` is the app shell, which asks on every screen
 * but only while something is waiting.
 */
export function useAlerts({ watch = false }: { watch?: boolean } = {}) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  return useQuery({
    queryKey: queryKeys.alerts,
    queryFn: () => alertService.list(),
    enabled: isAuthenticated,
    staleTime: 30_000,
    refetchInterval: watch
      ? (query) =>
          query.state.data?.content.some((alert) => alert.status === 'ACTIVE')
            ? WATCH_REFETCH_MS
            : false
      : LIVE_REFETCH_MS,
    refetchOnWindowFocus: true,
  });
}

/** Lets a few requests out at a time: a full watchlist is a hundred of them. */
function gate(limit: number) {
  const waiting: Array<() => void> = [];
  let free = limit;
  return async <T>(job: () => Promise<T>): Promise<T> => {
    if (free > 0) free -= 1;
    else await new Promise<void>((next) => waiting.push(next));
    try {
      return await job();
    } finally {
      // The place is handed on, so nobody can slip in between.
      const next = waiting.shift();
      if (next) next();
      else free += 1;
    }
  };
}

const through = gate(6);

// Outside the hook on purpose: an inline `combine` runs on every render, and
// dragging the day would rebuild every line of the list on every frame.
const together = (results: UseQueryResult<StockHistory>[]) => ({
  /** In the order the symbols were asked in. */
  histories: results.map((result) => result.data),
  failed: results.map((result) => result.isError),
  /** Nothing is on its way any more, whatever came of it. */
  settled: results.every((result) => !result.isPending),
  retry: () => results.forEach((result) => result.isError && void result.refetch()),
});

/**
 * Daily closes for a whole list, the first ones asked first. Same key as
 * `useStockHistory`, so the share's own page finds them already there.
 */
export function useHistories(symbols: string[], from: string, to: string, interval = '1d') {
  return useQueries({
    queries: symbols.map((symbol) => ({
      queryKey: queryKeys.stockHistory(symbol, from, to, interval),
      queryFn: ({ signal }: { signal: AbortSignal }) =>
        through(() =>
          // Whoever left the page while still in the queue asks for nothing.
          signal.aborted
            ? Promise.reject(new Error('aborted'))
            : stockService.getHistory(symbol, from, to, interval)
        ),
      staleTime: 30 * 60_000,
    })),
    combine: together,
  });
}
