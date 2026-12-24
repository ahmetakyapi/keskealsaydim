import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BellRing, GitCompare, Plus, Star, Wallet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { PageHeader } from '@/components/ui/page-header';
import { Panel } from '@/components/ui/panel';
import { ShimmerBlock, ShimmerTable } from '@/components/ui/skeleton';
import { DuelLine, Sparkline } from '@/components/ui/sparkline';
import { SymbolRow } from '@/components/ui/symbol-row';
import { ChangeBadge, Money, UnavailableValue } from '@/components/ui/value';
import { AllocationBar } from '@/components/portfolio/AllocationBar';
import { PortfolioHero } from '@/components/portfolio/PortfolioHero';
import {
  useAlerts,
  useCompareHistory,
  useMarketOverview,
  usePortfolio,
  useSparks,
  useUserProfile,
  useWatchlist,
} from '@/hooks/useQueries';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useNow } from '@/hooks/useNow';
import { distanceToTarget } from '@/lib/alerts';
import { downsample } from '@/lib/chart';
import { allocationOf } from '@/lib/portfolio';
import { sparkFor } from '@/lib/spark';
import { displaySymbol } from '@/lib/symbols';
import {
  cn,
  formatNumber,
  formatPercentValue,
  formatQuantity,
  formatRelativeTime,
} from '@/lib/utils';
import type { MarketQuote, SavedScenario } from '@/types';

function greetingFor(date: Date): string {
  const hour = date.getHours();
  if (hour < 6) return 'İyi Geceler';
  if (hour < 12) return 'Günaydın';
  if (hour < 18) return 'İyi Günler';
  return 'İyi Akşamlar';
}

/** What an investor in Türkiye glances at first, in reading order. */
const PULSE = ['XU100.IS', 'USDTRY=X', 'EURTRY=X', 'GC=F', '^GSPC', '^IXIC'] as const;

export default function DashboardPage() {
  useDocumentTitle('Panel');
  const navigate = useNavigate();
  const now = useNow(60_000);

  const portfolio = usePortfolio();
  const market = useMarketOverview();
  const watchlist = useWatchlist();
  const alerts = useAlerts();
  const scenarios = useCompareHistory(0, 3);
  const { data: profile } = useUserProfile();

  const valuesHidden = profile?.settings ? !profile.settings.showPortfolioValue : false;

  const summary = portfolio.data;
  const holdings = useMemo(
    () => [...(summary?.holdings ?? [])].sort((a, b) => b.currentValue - a.currentValue),
    [summary]
  );
  const allocation = useMemo(() => allocationOf(holdings), [holdings]);
  const topHoldings = holdings.slice(0, 5);

  const movers = useMemo(
    () =>
      (watchlist.data ?? [])
        .filter((item) => item.priceAvailable)
        .sort((a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent))
        .slice(0, 6),
    [watchlist.data]
  );

  const pulse = useMemo(() => {
    const quotes = new Map((market.data?.quotes ?? []).map((quote) => [quote.symbol, quote]));
    return PULSE.flatMap((symbol) => quotes.get(symbol) ?? []);
  }, [market.data]);

  const { data: sparks } = useSparks([
    ...topHoldings.map((holding) => holding.symbol),
    ...movers.map((item) => item.symbol),
    ...PULSE,
  ]);

  const activeAlerts = (alerts.data?.content ?? []).filter((alert) => alert.status === 'ACTIVE');
  const marketState = market.data?.marketState ?? 'UNKNOWN';

  return (
    <div className="space-y-5">
      <PageHeader
        title={`${greetingFor(now)}${profile?.name ? `, ${profile.name.split(' ')[0]}` : ''}`}
        description={
          market.data
            ? `${marketState === 'OPEN' ? 'Borsa İstanbul açık.' : 'Borsa İstanbul kapalı, fiyatlar son kapanıştan.'} Güncelleme: ${formatRelativeTime(new Date(market.dataUpdatedAt), now).toLocaleLowerCase('tr-TR')}.`
            : 'Fiyatlar alınıyor…'
        }
        actions={
          <>
            <Button variant="outline" asChild>
              <Link to="/portfolio?add=">
                <Plus className="h-4 w-4" aria-hidden="true" />
                Yatırım Ekle
              </Link>
            </Button>
            <Button asChild>
              <Link to="/compare">
                <GitCompare className="h-4 w-4" aria-hidden="true" />
                Karşılaştır
              </Link>
            </Button>
          </>
        }
      />

      {portfolio.isLoading ? (
        <ShimmerBlock className="h-[26rem] w-full rounded-2xl" />
      ) : portfolio.isError ? (
        <Card>
          <ErrorState
            error={portfolio.error}
            title="Portföy verisi alınamadı"
            onRetry={() => void portfolio.refetch()}
            retrying={portfolio.isFetching}
          />
        </Card>
      ) : summary && holdings.length > 0 ? (
        <PortfolioHero summary={summary} masked={valuesHidden} />
      ) : (
        <Card className="lit-edge">
          <EmptyState
            icon={Wallet}
            title="İlk Yatırımınızı Ekleyin"
            description="Neyi, ne zaman, kaça aldığınızı yazın. Bugünkü değerini ve aynı parayı dolara, altına ya da BIST 100'e koysaydınız ne olacağını burada görün."
            actionLabel="Yatırım Ekle"
            onAction={() => navigate('/portfolio?add=')}
            secondaryLabel="Önce Karşılaştırma Yap"
            onSecondary={() => navigate('/compare')}
          />
        </Card>
      )}

      <MarketPulse
        quotes={pulse}
        sparks={sparks}
        loading={market.isLoading}
        error={market.isError ? market.error : null}
        onRetry={() => void market.refetch()}
      />

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Pozisyonlarım" link={{ to: '/portfolio', label: 'Tümü' }}>
          {portfolio.isLoading ? (
            <ShimmerTable rows={4} />
          ) : topHoldings.length === 0 ? (
            <EmptyState
              icon={Wallet}
              compact
              className="flex-1"
              title="Henüz pozisyon yok"
              description="Eklediğiniz hisseler, büyüklük sırasıyla burada durur."
            />
          ) : (
            <>
              <AllocationBar slices={allocation} className="mb-3" />
              <ul className="flex flex-1 flex-col divide-y divide-border/70">
                {topHoldings.map((holding) => (
                  <li key={holding.id} className="flex flex-1 flex-col justify-center py-0.5">
                    <SymbolRow
                      symbol={holding.symbol}
                      spark={sparkFor(sparks, holding.symbol)}
                      detail={`${formatQuantity(holding.quantity)} adet · ${holding.symbolName}`}
                    >
                      {holding.stale ? (
                        <UnavailableValue />
                      ) : (
                        <>
                          <Money
                            value={holding.currentValue}
                            className={cn(
                              'text-sm font-semibold',
                              valuesHidden && 'select-none blur-sm'
                            )}
                          />
                          <ChangeBadge value={holding.profitPercent} size="sm" />
                        </>
                      )}
                    </SymbolRow>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Panel>

        <Panel title="İzlediklerim" link={{ to: '/watchlist', label: 'Tümü' }}>
          {watchlist.isLoading ? (
            <ShimmerTable rows={4} />
          ) : watchlist.isError ? (
            <ErrorState error={watchlist.error} onRetry={() => void watchlist.refetch()} compact />
          ) : movers.length === 0 ? (
            <EmptyState
              icon={Star}
              compact
              className="flex-1"
              title="Listeniz boş"
              description="Aklınızda olan hisseleri ekleyin; günün en hareketlisi en üstte görünür."
              secondaryLabel="Hisse Ekle"
              onSecondary={() => navigate('/watchlist')}
            />
          ) : (
            <ul className="flex flex-1 flex-col divide-y divide-border/70">
              {movers.map((item) => (
                <li key={item.id} className="flex flex-1 flex-col justify-center py-0.5">
                  <SymbolRow
                    symbol={item.symbol}
                    detail={item.symbolName}
                    spark={sparkFor(sparks, item.symbol)}
                  >
                    <Money
                      value={item.price}
                      currency={item.currency}
                      price
                      className="text-sm font-semibold"
                    />
                    <ChangeBadge value={item.changePercent} size="sm" />
                  </SymbolRow>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Son Senaryolarım" link={{ to: '/compare?tab=gecmis', label: 'Tümü' }}>
          {scenarios.isLoading ? (
            <ShimmerTable rows={3} />
          ) : scenarios.isError ? (
            <ErrorState error={scenarios.error} onRetry={() => void scenarios.refetch()} compact />
          ) : (scenarios.data?.content.length ?? 0) === 0 ? (
            <EmptyState
              icon={GitCompare}
              compact
              className="flex-1"
              title="Kayıtlı senaryo yok"
              description="Bir karşılaştırmayı kaydettiğinizde buradan tek dokunuşla açılır."
            />
          ) : (
            <ul className="flex flex-1 flex-col divide-y divide-border/70">
              {scenarios.data?.content.map((scenario) => (
                <li key={scenario.id} className="flex flex-1 flex-col justify-center py-0.5">
                  <ScenarioRow scenario={scenario} />
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Fiyat Alarmlarım" link={{ to: '/alerts', label: 'Tümü' }}>
          {alerts.isLoading ? (
            <ShimmerTable rows={3} />
          ) : alerts.isError ? (
            <ErrorState error={alerts.error} onRetry={() => void alerts.refetch()} compact />
          ) : activeAlerts.length === 0 ? (
            <EmptyState
              icon={BellRing}
              compact
              className="flex-1"
              title="Bekleyen alarm yok"
              description="Bir hisse aklınızdaki fiyata gelince haber verelim."
              secondaryLabel="Alarm Kur"
              onSecondary={() => navigate('/alerts')}
            />
          ) : (
            <ul className="flex flex-1 flex-col divide-y divide-border/70">
              {activeAlerts.slice(0, 3).map((alert) => {
                const currency = alert.currency ?? 'TRY';
                const distance = distanceToTarget(
                  alert.currentPrice,
                  alert.targetPrice,
                  alert.direction
                );
                return (
                  <li key={alert.id} className="flex flex-1 flex-col justify-center py-0.5">
                    <SymbolRow
                      symbol={alert.symbol}
                      spark={null}
                      detail={
                        <>
                          <Money value={alert.targetPrice} currency={currency} price />{' '}
                          {alert.direction === 'ABOVE' ? 'üstüne çıkınca' : 'altına inince'}
                        </>
                      }
                    >
                      {alert.currentPrice > 0 ? (
                        <>
                          <Money
                            value={alert.currentPrice}
                            currency={currency}
                            price
                            className="text-sm font-semibold"
                          />
                          {distance && !distance.reached && (
                            <span className="text-xs text-muted-foreground" data-numeric="">
                              {formatPercentValue(Math.abs(distance.movePercent), 1)}{' '}
                              {distance.movePercent > 0 ? 'yükselmeli' : 'düşmeli'}
                            </span>
                          )}
                        </>
                      ) : (
                        <UnavailableValue />
                      )}
                    </SymbolRow>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}

function MarketPulse({
  quotes,
  sparks,
  loading,
  error,
  onRetry,
}: {
  quotes: MarketQuote[];
  sparks: Record<string, number[]> | undefined;
  loading: boolean;
  error: unknown;
  onRetry: () => void;
}) {
  if (error) {
    return (
      <Card>
        <ErrorState error={error} title="Piyasa verisi alınamadı" onRetry={onRetry} compact />
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      {/* 1px gaps over a border-coloured ground draw even rules at any column
          count, with no stray line at the edges. */}
      <ul className="grid grid-cols-2 gap-px bg-border sm:grid-cols-3 xl:grid-cols-6">
        {loading
          ? PULSE.map((symbol) => (
              <li key={symbol} className="bg-card p-4">
                <ShimmerBlock className="h-20 w-full" />
              </li>
            ))
          : quotes.map((quote) => (
              <li key={quote.symbol} className="bg-card">
                <Link
                  to={`/stocks/${encodeURIComponent(quote.symbol)}`}
                  className="flex h-full flex-col p-4 transition-colors hover:bg-accent/60"
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs text-muted-foreground">
                      {displaySymbol(quote.symbol)}
                    </span>
                    <ChangeBadge value={quote.changePercent} size="sm" />
                  </span>
                  <span className="mt-1.5 font-semibold" data-numeric="">
                    {formatNumber(quote.price, 2)}
                  </span>
                  <Sparkline values={sparkFor(sparks, quote.symbol)} className="mt-2 h-7 w-full" />
                </Link>
              </li>
            ))}
      </ul>
    </Card>
  );
}

function ScenarioRow({ scenario }: { scenario: SavedScenario }) {
  const winnerIsB = scenario.result.difference.winnerSymbol === 'B';
  const winner = winnerIsB ? scenario.result.symbolB : scenario.result.symbolA;
  const loser = winnerIsB ? scenario.result.symbolA : scenario.result.symbolB;
  const line = useMemo(
    () => downsample(scenario.result.series ?? [], 40),
    [scenario.result.series]
  );

  const params = new URLSearchParams({
    a: scenario.symbolA,
    b: scenario.symbolB,
    from: scenario.startDate.slice(0, 10),
    amount: String(scenario.amount),
  });
  if (scenario.endDate) params.set('to', scenario.endDate.slice(0, 10));

  return (
    <Link
      to={`/compare?${params.toString()}`}
      className="-mx-2 flex min-h-[3.75rem] items-center gap-4 rounded-xl px-2 py-2.5 transition-colors hover:bg-accent/60 active:bg-accent"
    >
      <DuelLine
        valuesA={line.map((point) => point.valueA)}
        valuesB={line.map((point) => point.valueB)}
        className="h-9 w-16 shrink-0"
      />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold">
          {scenario.title ||
            `${displaySymbol(scenario.symbolA)} yerine ${displaySymbol(scenario.symbolB)}`}
        </span>
        <span className="block truncate text-xs text-muted-foreground">
          {scenario.startDate.slice(0, 4)} yılından beri
        </span>
      </span>
      <span className="shrink-0 text-right">
        <Money
          value={Math.abs(winner.endValue - loser.endValue)}
          className="block text-sm font-semibold"
        />
        <span className="text-xs text-muted-foreground">
          {displaySymbol(winnerIsB ? scenario.symbolB : scenario.symbolA)} önde
        </span>
      </span>
    </Link>
  );
}
