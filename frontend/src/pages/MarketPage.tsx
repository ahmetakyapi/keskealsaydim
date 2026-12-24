import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { ErrorState } from '@/components/ui/error-state';
import { PageHeader } from '@/components/ui/page-header';
import { Panel } from '@/components/ui/panel';
import { Segmented } from '@/components/ui/segmented';
import { ShimmerBlock, ShimmerTable } from '@/components/ui/skeleton';
import { SortMenu } from '@/components/ui/sort-menu';
import { Sparkline } from '@/components/ui/sparkline';
import { SymbolListHead, SymbolRow } from '@/components/ui/symbol-row';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { ChangeBadge, Money } from '@/components/ui/value';
import { useMarketOverview, useSparks } from '@/hooks/useQueries';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useNow } from '@/hooks/useNow';
import { heatOf } from '@/lib/heat';
import { sparkFor } from '@/lib/spark';
import { companyName, displaySymbol } from '@/lib/symbols';
import {
  cn,
  formatCompact,
  formatNumber,
  formatPercent,
  updatedLabel,
  matchesQuery,
} from '@/lib/utils';
import type { MarketCategory, MarketQuote } from '@/types';

type CategoryFilter = MarketCategory | 'ALL';

const CATEGORIES: ReadonlyArray<{ value: CategoryFilter; label: string }> = [
  { value: 'ALL', label: 'Tümü' },
  { value: 'BIST', label: 'Borsa İstanbul' },
  { value: 'US', label: 'ABD' },
  { value: 'INDEX', label: 'Endeks' },
  { value: 'CURRENCY', label: 'Döviz' },
  { value: 'COMMODITY', label: 'Emtia' },
];

type SortKey = 'changeDesc' | 'changeAsc' | 'volume' | 'symbol';

const SORT_OPTIONS: ReadonlyArray<{ value: SortKey; label: string }> = [
  { value: 'changeDesc', label: 'En Çok Yükselenler' },
  { value: 'changeAsc', label: 'En Çok Düşenler' },
  { value: 'volume', label: 'Hacme Göre' },
  { value: 'symbol', label: 'Sembole Göre' },
];

const INITIAL_ROWS = 12;

const MARKET_STATE = {
  OPEN: 'BIST Açık',
  CLOSED: 'BIST Kapalı',
  UNKNOWN: 'Seans Durumu Bilinmiyor',
} as const;

export default function MarketPage() {
  useDocumentTitle('Piyasa');
  const now = useNow(30_000);

  const { data, isLoading, isError, error, refetch, isFetching, dataUpdatedAt } =
    useMarketOverview();

  const [category, setCategory] = useState<CategoryFilter>('ALL');
  const [query, setQuery] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('changeDesc');
  const [expanded, setExpanded] = useState(false);

  const quotes = useMemo(() => data?.quotes ?? [], [data]);
  const { data: sparks } = useSparks(quotes.map((quote) => quote.symbol));

  const visibleQuotes = useMemo(() => {
    const filtered = quotes.filter((quote) => {
      if (category !== 'ALL' && quote.category !== category) return false;
      if (!query) return true;
      return (
        matchesQuery(quote.symbol, query) ||
        matchesQuery(companyName(quote.symbol, quote.name), query) ||
        matchesQuery(displaySymbol(quote.symbol), query)
      );
    });

    return [...filtered].sort((a, b) => {
      switch (sortKey) {
        case 'changeAsc':
          return a.changePercent - b.changePercent;
        case 'volume':
          return b.volume - a.volume;
        case 'symbol':
          return displaySymbol(a.symbol).localeCompare(displaySymbol(b.symbol), 'tr');
        default:
          return b.changePercent - a.changePercent;
      }
    });
  }, [quotes, category, query, sortKey]);

  // The map above already shows the whole day; the list opens on its top.
  const listed = expanded || query ? visibleQuotes : visibleQuotes.slice(0, INITIAL_ROWS);

  // Gold closes the grid: four indices and three pairs would leave a hole.
  const headline = [
    ...quotes.filter((quote) => quote.category === 'INDEX'),
    ...quotes.filter((quote) => quote.category === 'CURRENCY'),
    ...quotes.filter((quote) => quote.symbol === 'GC=F'),
  ].slice(0, 8);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Piyasa"
        meta={
          data && (
            <>
              <Badge variant={data.marketState === 'OPEN' ? 'success' : 'neutral'}>
                {MARKET_STATE[data.marketState as keyof typeof MARKET_STATE] ??
                  MARKET_STATE.UNKNOWN}
              </Badge>
              <span className="text-xs text-muted-foreground">
                {updatedLabel(dataUpdatedAt, now)}
              </span>
              {data.partial && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span>
                      <Badge variant="warning">Kısmi Veri</Badge>
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>
                    {data.requestedSymbols} sembolden {data.resolvedSymbols} tanesi alınabildi.
                    Eksik olanlar listede görünmüyor.
                  </TooltipContent>
                </Tooltip>
              )}
            </>
          )
        }
        actions={
          <Button
            variant="outline"
            onClick={() => void refetch()}
            loading={isFetching && !isLoading}
          >
            {!(isFetching && !isLoading) && <RefreshCw className="h-4 w-4" aria-hidden="true" />}
            <span className="max-sm:sr-only">Yenile</span>
          </Button>
        }
      />

      {isError ? (
        <Card>
          <ErrorState
            error={error}
            title="Piyasa verisi alınamadı"
            onRetry={() => void refetch()}
            retrying={isFetching}
          />
        </Card>
      ) : (
        <>
          {isLoading ? (
            <ShimmerBlock className="h-64 w-full rounded-2xl" />
          ) : (
            headline.length > 0 && (
              // One surface with hairlines between cells, not eight cards.
              <Card className="grid grid-cols-2 gap-px overflow-hidden bg-border xl:grid-cols-4">
                {headline.map((quote) => (
                  <Link
                    key={quote.symbol}
                    to={`/stocks/${encodeURIComponent(quote.symbol)}`}
                    className="group bg-card p-3 sm:p-4 transition-colors hover:bg-surface-raised sm:p-5"
                  >
                    <span className="flex items-start justify-between gap-2">
                      <span className="truncate text-sm text-muted-foreground">
                        {displaySymbol(quote.symbol)}
                      </span>
                      <ChangeBadge value={quote.changePercent} size="sm" />
                    </span>
                    <span className="mt-2 flex items-end justify-between gap-3">
                      <span className="text-lg font-semibold sm:text-xl">
                        <QuotePrice quote={quote} />
                      </span>
                      <Sparkline
                        values={sparkFor(sparks, quote.symbol)}
                        className="hidden h-9 w-20 sm:block"
                      />
                    </span>
                  </Link>
                ))}
              </Card>
            )
          )}

          <HeatMap quotes={quotes} loading={isLoading} />

          <Panel
            title="Tüm Enstrümanlar"
            actions={
              <span className="text-sm text-muted-foreground" data-numeric="">
                {visibleQuotes.length}
              </span>
            }
          >
            <div className="flex flex-col gap-3 pb-3 lg:flex-row lg:items-center lg:justify-between">
              <Segmented
                label="Kategori"
                value={category}
                options={CATEGORIES}
                onChange={setCategory}
              />
              <div className="flex items-center gap-2">
                <div className="min-w-0 flex-1 lg:w-60">
                  <Input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Sembol ya da şirket"
                    aria-label="Piyasa listesinde ara"
                    icon={<Search className="h-4 w-4" />}
                  />
                </div>
                <SortMenu value={sortKey} options={SORT_OPTIONS} onChange={setSortKey} />
              </div>
            </div>

            {isLoading ? (
              <ShimmerTable rows={8} />
            ) : visibleQuotes.length === 0 ? (
              <p className="py-10 text-center text-sm text-muted-foreground">
                {query ? `“${query}” için sonuç bulunamadı.` : 'Bu kategoride veri yok.'}
              </p>
            ) : (
              <>
                <SymbolListHead
                  figures="Fiyat ve Bugün"
                  figuresClassName="w-32"
                  columns={<span className="hidden w-32 text-right lg:block">Hacim</span>}
                />
                <ul className="divide-y divide-border/70">
                  {listed.map((quote) => (
                    <li key={quote.symbol}>
                      <SymbolRow
                        symbol={quote.symbol}
                        detail={companyName(quote.symbol, quote.name)}
                        spark={sparkFor(sparks, quote.symbol)}
                        columns={
                          <span className="hidden w-32 text-right text-xs text-muted-foreground lg:block">
                            {quote.volume > 0 && (
                              <span data-numeric="">{formatCompact(quote.volume)}</span>
                            )}
                          </span>
                        }
                        className="[&>span:last-child]:w-24 sm:[&>span:last-child]:w-32"
                      >
                        <span className="text-sm font-semibold">
                          <QuotePrice quote={quote} />
                        </span>
                        <ChangeBadge value={quote.changePercent} size="sm" />
                      </SymbolRow>
                    </li>
                  ))}
                </ul>
                {listed.length < visibleQuotes.length && (
                  <Button
                    variant="outline"
                    className="mt-4 w-full"
                    onClick={() => setExpanded(true)}
                  >
                    Hepsini Göster ({visibleQuotes.length})
                  </Button>
                )}
              </>
            )}
          </Panel>

          <p className="text-center text-xs text-muted-foreground">
            Veriler Yahoo Finance üzerinden alınır ve 15 dakikaya kadar gecikmeli olabilir. Yatırım
            tavsiyesi değildir.
          </p>
        </>
      )}
    </div>
  );
}

/** Index points and exchange rates are not money; shares and futures are. */
function QuotePrice({ quote }: { quote: MarketQuote }) {
  if (quote.category === 'INDEX' || quote.category === 'CURRENCY') {
    return (
      <span data-numeric="">
        {formatNumber(quote.price, quote.category === 'CURRENCY' ? 4 : 2)}
      </span>
    );
  }
  return <Money value={quote.price} currency={quote.currency || 'TRY'} price />;
}

/**
 * The day at a glance: every followed share as a tile, its colour as strong
 * as its move. The number stays on the tile, so colour is never the only cue.
 */
function HeatMap({ quotes, loading }: { quotes: MarketQuote[]; loading: boolean }) {
  const equities = useMemo(
    () =>
      quotes
        .filter((quote) => quote.category === 'BIST' || quote.category === 'US')
        .sort((a, b) => b.changePercent - a.changePercent),
    [quotes]
  );
  if (loading) return <ShimmerBlock className="h-72 w-full rounded-2xl" />;
  if (equities.length === 0) return null;

  const up = equities.filter((quote) => quote.changePercent > 0).length;
  const down = equities.filter((quote) => quote.changePercent < 0).length;

  return (
    <Panel
      title="Bugünün Haritası"
      description={`İzlenen ${equities.length} hisseden ${up} tanesi yükseliyor, ${down} tanesi düşüyor.`}
    >
      <ul className="grid grid-cols-3 gap-1.5 sm:grid-cols-6 xl:grid-cols-[repeat(11,minmax(0,1fr))]">
        {equities.map((quote) => {
          const heat = heatOf(quote.changePercent);
          return (
            <li key={quote.symbol}>
              <Link
                to={`/stocks/${encodeURIComponent(quote.symbol)}`}
                title={companyName(quote.symbol, quote.name)}
                style={
                  {
                    backgroundColor:
                      heat.direction === 'flat'
                        ? undefined
                        : `hsl(var(--${heat.direction === 'up' ? 'success' : 'danger'}) / ${heat.strength})`,
                  } as React.CSSProperties
                }
                className={cn(
                  'flex h-12 flex-col sm:h-[4.5rem] items-center justify-center rounded-xl ring-inset ring-foreground/20 transition-[box-shadow,transform] duration-300 hover:scale-[1.04] hover:ring-2 active:scale-100',
                  heat.direction === 'flat' && 'bg-muted'
                )}
              >
                <span className="text-sm font-semibold">{displaySymbol(quote.symbol)}</span>
                <span className="mt-0.5 text-xs" data-numeric="">
                  {formatPercent(quote.changePercent)}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
