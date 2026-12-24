import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Star, Wallet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { PageHeader } from '@/components/ui/page-header';
import { Panel } from '@/components/ui/panel';
import { ShimmerBlock, ShimmerTable } from '@/components/ui/skeleton';

import { SymbolRow } from '@/components/ui/symbol-row';
import { ChangeBadge, Money, Percent, UnavailableValue } from '@/components/ui/value';
import { PortfolioHero } from '@/components/portfolio/PortfolioHero';
import {
  useMarketOverview,
  usePortfolio,
  useSparks,
  useUserProfile,
  useWatchlist,
} from '@/hooks/useQueries';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useNow } from '@/hooks/useNow';
import { sparkFor } from '@/lib/spark';
import { displaySymbol } from '@/lib/symbols';
import { cn, formatNumber, formatQuantity, updatedLabel } from '@/lib/utils';
import type { MarketQuote } from '@/types';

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
  const { data: profile } = useUserProfile();

  const valuesHidden = profile?.settings ? !profile.settings.showPortfolioValue : false;

  const summary = portfolio.data;
  const holdings = useMemo(
    () => [...(summary?.holdings ?? [])].sort((a, b) => b.currentValue - a.currentValue),
    [summary]
  );
  const topHoldings = holdings.slice(0, 5);

  const movers = useMemo(
    () =>
      (watchlist.data ?? [])
        .filter((item) => item.priceAvailable)
        .sort((a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent))
        .slice(0, 5),
    [watchlist.data]
  );

  const pulse = useMemo(() => {
    const quotes = new Map((market.data?.quotes ?? []).map((quote) => [quote.symbol, quote]));
    return PULSE.flatMap((symbol) => quotes.get(symbol) ?? []);
  }, [market.data]);

  const { data: sparks } = useSparks([
    ...topHoldings.map((holding) => holding.symbol),
    ...movers.map((item) => item.symbol),
  ]);

  const marketState = market.data?.marketState ?? 'UNKNOWN';

  return (
    <div className="space-y-5">
      <PageHeader
        title={`${greetingFor(now)}${profile?.name ? `, ${profile.name.split(' ')[0]}` : ''}`}
        description={
          market.data
            ? `${marketState === 'OPEN' ? 'Borsa İstanbul açık.' : 'Borsa İstanbul kapalı, fiyatlar son kapanıştan.'} ${updatedLabel(market.dataUpdatedAt, now)}.`
            : 'Fiyatlar alınıyor…'
        }
        actions={
          <Button asChild>
            <Link to="/portfolio?add=">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Yatırım Ekle
            </Link>
          </Button>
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
        <Card>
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
              <ul className="flex flex-1 flex-col">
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
            <ul className="flex flex-1 flex-col">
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
      </div>
    </div>
  );
}

function MarketPulse({
  quotes,
  loading,
  error,
  onRetry,
}: {
  quotes: MarketQuote[];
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
    <ul
      aria-label="Piyasa özeti"
      className="grid grid-cols-2 gap-x-6 gap-y-4 px-1 py-2 sm:grid-cols-3 xl:grid-cols-6"
    >
      {loading
        ? PULSE.map((symbol) => (
            <li key={symbol}>
              <ShimmerBlock className="h-11 w-full" />
            </li>
          ))
        : quotes.map((quote) => (
            <li key={quote.symbol}>
              <Link
                to={`/stocks/${encodeURIComponent(quote.symbol)}`}
                className="block rounded-lg transition-opacity hover:opacity-70"
              >
                <span className="block truncate text-xs text-muted-foreground">
                  {displaySymbol(quote.symbol)}
                </span>
                <span className="mt-0.5 flex flex-wrap items-baseline gap-x-2">
                  <span className="text-sm font-semibold" data-numeric="">
                    {formatNumber(quote.price, 2)}
                  </span>
                  <Percent value={quote.changePercent} className="text-xs" />
                </span>
              </Link>
            </li>
          ))}
    </ul>
  );
}
