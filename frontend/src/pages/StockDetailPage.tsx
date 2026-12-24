import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowLeft, BellPlus, GitCompare, Plus, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { ErrorState } from '@/components/ui/error-state';
import { RangeBar } from '@/components/ui/range-bar';
import { Segmented } from '@/components/ui/segmented';
import { ShimmerBlock } from '@/components/ui/skeleton';
import { SymbolMark } from '@/components/ui/symbol-mark';
import { ChangeBadge, Money, Percent } from '@/components/ui/value';
import {
  useAddWatchlistItem,
  usePortfolio,
  useRemoveWatchlistItem,
  useStockHistory,
  useStockQuote,
  useUserProfile,
  useWatchlist,
} from '@/hooks/useQueries';
import { useChartPalette } from '@/hooks/useChartPalette';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { baseSymbol, companyName, displaySymbol } from '@/lib/symbols';
import { axisDefaults, dateTickFormatter, monthStartTicks } from '@/lib/chart';
import { getApiErrorMessage } from '@/lib/api-error';
import {
  cn,
  formatCompact,
  formatDate,
  formatDateTime,
  formatNumber,
  formatPrice,
  formatQuantity,
  subtractMonths,
  subtractYears,
  toISODate,
  TODAY_ISO,
} from '@/lib/utils';

/**
 * Every list in the app rendered rows as clickable but had nowhere to send
 * them. This is that destination: one symbol, its price history, and the
 * actions that were previously only reachable by retyping the ticker.
 */

const RANGES = [
  { value: '1M', label: '1 Ay', months: 1, interval: '1d' },
  { value: '3M', label: '3 Ay', months: 3, interval: '1d' },
  { value: '6M', label: '6 Ay', months: 6, interval: '1d' },
  { value: '1Y', label: '1 Yıl', months: 12, interval: '1d' },
  { value: '5Y', label: '5 Yıl', months: 60, interval: '1wk' },
] as const;

type RangeValue = (typeof RANGES)[number]['value'];

export default function StockDetailPage() {
  const { symbol = '' } = useParams<{ symbol: string }>();
  const navigate = useNavigate();
  const palette = useChartPalette();

  const { data: profile } = useUserProfile();
  const { data: portfolio } = usePortfolio();

  // The reader's own default period, once the profile has loaded, until they
  // pick another one here.
  const [picked, setRange] = useState<RangeValue | null>(null);
  const preferred = RANGES.find((item) => item.value === profile?.settings?.defaultChartPeriod);
  const range: RangeValue = picked ?? preferred?.value ?? '1Y';

  const rangeConfig = RANGES.find((item) => item.value === range) ?? RANGES[3];
  const { from, to } = useMemo(() => {
    const today = new Date();
    const start =
      rangeConfig.months >= 12
        ? subtractYears(today, rangeConfig.months / 12)
        : subtractMonths(today, rangeConfig.months);
    return { from: toISODate(start), to: TODAY_ISO() };
  }, [rangeConfig.months]);

  const quoteQuery = useStockQuote(symbol);
  const historyQuery = useStockHistory(symbol, from, to, rangeConfig.interval);
  const watchlistQuery = useWatchlist();
  const addToWatchlist = useAddWatchlistItem();
  const removeFromWatchlist = useRemoveWatchlistItem();

  const quote = quoteQuery.data;
  useDocumentTitle(quote?.name ? `${symbol} · ${quote.name}` : symbol);

  const watchlistEntry = watchlistQuery.data?.find(
    (item) => item.symbol.toUpperCase() === symbol.toUpperCase()
  );

  const chartData = useMemo(() => {
    const points = historyQuery.data?.data ?? [];
    return points.map((point) => ({
      date: point.date,
      close: point.adjustedClose > 0 ? point.adjustedClose : point.close,
    }));
  }, [historyQuery.data]);

  const rangeReturn = useMemo(() => {
    if (chartData.length < 2) return null;
    const first = chartData[0].close;
    const last = chartData[chartData.length - 1].close;
    if (first <= 0) return null;
    return ((last - first) / first) * 100;
  }, [chartData]);

  const currency = quote?.currency ?? 'TRY';

  const title = displaySymbol(symbol);
  // Points and exchange rates are not money; a currency sign would lie.
  const isShare = !/[=^]/.test(symbol) && !/^XU\d/.test(symbol);

  const showPrice = (value: number) =>
    isShare ? formatPrice(value, currency) : formatNumber(value);

  const holding = (portfolio?.holdings ?? []).filter(
    (item) => baseSymbol(item.symbol) === baseSymbol(symbol)
  );
  const heldQuantity = holding.reduce((sum, item) => sum + item.quantity, 0);
  const heldValue = holding.reduce((sum, item) => sum + item.currentValue, 0);
  const heldProfit = holding.reduce((sum, item) => sum + item.profit, 0);

  // A missing field arrives as 0, and "Açılış ₺0,00" reads as a real price:
  // facts without a value are left out.
  const facts = quote
    ? [
        { label: 'Açılış', value: quote.open > 0 && showPrice(quote.open) },
        {
          label: 'Önceki Kapanış',
          value: quote.previousClose > 0 && showPrice(quote.previousClose),
        },
        {
          label: 'Hacim',
          value: quote.volume > 0 && formatCompact(quote.volume),
        },
        {
          label: 'Piyasa Değeri',
          value: quote.marketCap > 0 && formatCompact(quote.marketCap),
        },
      ].filter((fact) => fact.value)
    : [];

  /** A round sum in the share's own currency, so no exchange rate is implied. */
  const stake = currency === 'TRY' ? 10_000 : 1_000;

  const tickDate = useMemo(
    () =>
      chartData.length > 1
        ? dateTickFormatter(chartData[0].date, chartData[chartData.length - 1].date)
        : (value: string) => value,
    [chartData]
  );
  const dateTicks = useMemo(
    () => monthStartTicks(chartData.map((point) => point.date)),
    [chartData]
  );

  // Opened from a shared link or a new tab there is no page to go back to,
  // and `navigate(-1)` would leave the app; the market list is the parent.
  const goBack = () => {
    const historyIndex = (window.history.state as { idx?: number } | null)?.idx ?? 0;
    if (historyIndex > 0) navigate(-1);
    else navigate('/market');
  };

  const handleWatchlistToggle = async () => {
    try {
      if (watchlistEntry) {
        await removeFromWatchlist.mutateAsync(watchlistEntry.id);
        toast.success(`${symbol} izleme listesinden çıkarıldı`);
      } else {
        await addToWatchlist.mutateAsync({ symbol, symbolName: quote?.name });
        toast.success(`${symbol} izleme listesine eklendi`);
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  if (quoteQuery.isError) {
    return (
      <div className="space-y-5">
        <Button variant="ghost" size="sm" onClick={goBack}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Geri
        </Button>
        <Card>
          <ErrorState
            error={quoteQuery.error}
            title={`${title} bulunamadı`}
            onRetry={() => void quoteQuery.refetch()}
            retrying={quoteQuery.isFetching}
          />
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <Button variant="ghost" size="sm" className="-ml-2" onClick={goBack}>
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Geri
      </Button>

      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <SymbolMark symbol={symbol} size="lg" />
          <div className="min-w-0">
            <h1 className="display-sm text-2xl sm:text-3xl">{title}</h1>
            <p className="truncate text-sm text-muted-foreground">
              {companyName(symbol, quote?.name)}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 max-sm:w-full">
          <Button
            variant="outline"
            onClick={() => void handleWatchlistToggle()}
            aria-pressed={Boolean(watchlistEntry)}
          >
            <Star
              className={cn('h-4 w-4', watchlistEntry && 'fill-warning text-warning')}
              aria-hidden="true"
            />
            {watchlistEntry ? 'İzleniyor' : 'İzle'}
          </Button>
          <Button variant="outline" asChild>
            <Link to={`/alerts?symbol=${encodeURIComponent(symbol)}`}>
              <BellPlus className="h-4 w-4" aria-hidden="true" />
              Alarm
            </Link>
          </Button>
          {isShare && (
            <Button variant="outline" asChild>
              <Link to={`/portfolio?add=${encodeURIComponent(symbol)}`}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Portföy
              </Link>
            </Button>
          )}
        </div>
      </header>

      <Card className="lit-edge grid overflow-hidden lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex min-w-0 flex-col p-5 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            {quote ? (
              <div>
                <p className="display text-[clamp(2rem,9vw,3.25rem)] leading-none">
                  {isShare ? (
                    <Money value={quote.price} currency={currency} price />
                  ) : (
                    <AnimatedNumber value={quote.price} format="number" />
                  )}
                </p>
                <p className="mt-3 flex flex-wrap items-center gap-2">
                  <ChangeBadge
                    value={quote.changePercent}
                    amount={isShare ? quote.change : undefined}
                    currency={currency}
                  />
                  <span className="text-xs text-muted-foreground">
                    {quote.lastUpdated ? formatDateTime(quote.lastUpdated) : 'bugün'}
                  </span>
                </p>
              </div>
            ) : (
              <ShimmerBlock className="h-20 w-56" />
            )}
            <Segmented
              label="Grafik aralığı"
              value={range}
              options={RANGES.map((item) => ({
                value: item.value,
                label: item.label,
              }))}
              onChange={setRange}
            />
          </div>

          <div className="relative mt-6 h-[17rem] w-full sm:h-[22rem] lg:h-auto lg:min-h-[22rem] lg:flex-1">
            {historyQuery.isLoading ? (
              <ShimmerBlock className="h-full w-full rounded-xl" />
            ) : historyQuery.isError ? (
              <ErrorState
                error={historyQuery.error}
                title="Grafik verisi yüklenemedi"
                onRetry={() => void historyQuery.refetch()}
                retrying={historyQuery.isFetching}
                compact
              />
            ) : chartData.length < 2 ? (
              <p className="flex h-full items-center justify-center text-sm text-muted-foreground">
                Bu aralıkta yeterli veri bulunamadı.
              </p>
            ) : (
              <div className="absolute inset-0">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="stock-detail-fill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={palette.series[0]} stopOpacity={0.28} />
                        <stop offset="100%" stopColor={palette.series[0]} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke={palette.grid} strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="date"
                      {...axisDefaults(palette)}
                      minTickGap={40}
                      ticks={dateTicks}
                      tickFormatter={tickDate}
                    />
                    <YAxis
                      {...axisDefaults(palette)}
                      width={64}
                      domain={['auto', 'auto']}
                      tickFormatter={(value: number) => formatCompact(value)}
                    />
                    <RechartsTooltip
                      contentStyle={{
                        background: palette.tooltipBg,
                        border: `1px solid ${palette.tooltipBorder}`,
                        borderRadius: 12,
                        color: palette.text,
                        fontSize: 12,
                      }}
                      labelFormatter={(value) => formatDate(String(value))}
                      formatter={(value: number) => [showPrice(value), 'Kapanış']}
                    />
                    <Area
                      type="monotone"
                      dataKey="close"
                      stroke={palette.series[0]}
                      strokeWidth={2}
                      fill="url(#stock-detail-fill)"
                      dot={false}
                      activeDot={{ r: 4 }}
                      isAnimationActive={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>

        <aside className="flex flex-col gap-6 border-t border-border bg-surface-raised/40 p-5 sm:p-6 lg:border-l lg:border-t-0">
          <div>
            <h2 className="display-sm text-lg leading-snug">{rangeConfig.label} Önce Alsaydınız</h2>
            {rangeReturn === null ? (
              <ShimmerBlock className="mt-3 h-16 w-full" />
            ) : (
              <>
                <p className="mt-2 text-sm text-muted-foreground">
                  {formatPrice(stake, currency).replace(/,00$/, '')} bugün şu olurdu:
                </p>
                <p className="mt-1 flex flex-wrap items-baseline gap-x-3">
                  <Money
                    value={stake * (1 + rangeReturn / 100)}
                    currency={currency}
                    className="display text-2xl"
                  />
                  <Percent value={rangeReturn} className="text-sm font-medium" />
                </p>
              </>
            )}
            <Button className="mt-4 w-full" asChild>
              <Link to={`/compare?a=${encodeURIComponent(symbol)}`}>
                <GitCompare className="h-4 w-4" aria-hidden="true" />
                Başka Hisseyle Karşılaştır
              </Link>
            </Button>
          </div>

          {heldQuantity > 0 && (
            <Link
              to="/portfolio"
              className="block rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/40"
            >
              <span className="block text-sm text-muted-foreground">
                Portföyünüzde {formatQuantity(heldQuantity)} adet
              </span>
              <span className="mt-1 flex flex-wrap items-baseline justify-between gap-2">
                <Money value={heldValue} className="font-semibold" />
                <Money value={heldProfit} signed className="text-sm" />
              </span>
            </Link>
          )}

          {quote && (
            <>
              <RangeBar
                label="Bugünkü aralık"
                low={quote.low}
                high={quote.high}
                value={quote.price}
                format={showPrice}
              />
              <RangeBar
                label="52 haftalık aralık"
                low={quote.week52Low}
                high={quote.week52High}
                value={quote.price}
                format={showPrice}
              />
              <dl className="mt-auto space-y-2.5 border-t border-border pt-5 text-sm">
                {facts.map((fact) => (
                  <div key={fact.label} className="flex items-baseline justify-between gap-3">
                    <dt className="text-muted-foreground">{fact.label}</dt>
                    <dd className="font-medium" data-numeric="">
                      {fact.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </>
          )}
        </aside>
      </Card>
    </div>
  );
}
