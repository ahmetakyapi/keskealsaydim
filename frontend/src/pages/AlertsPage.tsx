import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { ArrowDown, ArrowUp, BellPlus, BellRing, Pause, Play, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { PageHeader } from '@/components/ui/page-header';
import { Panel } from '@/components/ui/panel';
import { Segmented } from '@/components/ui/segmented';
import { ShimmerBlock } from '@/components/ui/skeleton';
import { SymbolMark } from '@/components/ui/symbol-mark';
import { TargetChart } from '@/components/ui/target-chart';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Money } from '@/components/ui/value';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { SymbolSearch } from '@/components/SymbolSearch';
import {
  useAlerts,
  useCreateAlert,
  useDeleteAlert,
  useSparks,
  useStockQuote,
  useUpdateAlert,
  useWatchlist,
} from '@/hooks/useQueries';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { getApiErrorMessage } from '@/lib/api-error';
import { distanceToTarget } from '@/lib/alerts';
import { sparkFor } from '@/lib/spark';
import { baseSymbol, companyName, displaySymbol } from '@/lib/symbols';
import { cn, formatDate, formatPercentValue, formatPrice, TODAY_ISO } from '@/lib/utils';
import type { AlertDirection, AlertStatus, PriceAlert } from '@/types';

const STATUS_META: Record<
  AlertStatus,
  { label: string; variant: 'default' | 'success' | 'neutral' | 'warning' }
> = {
  ACTIVE: { label: 'Aktif', variant: 'default' },
  TRIGGERED: { label: 'Tetiklendi', variant: 'success' },
  CANCELLED: { label: 'İptal Edildi', variant: 'neutral' },
  EXPIRED: { label: 'Süresi Doldu', variant: 'neutral' },
};

type FilterValue = 'active' | 'triggered' | 'all';

export default function AlertsPage() {
  useDocumentTitle('Fiyat Alarmları');
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const { data, isLoading, isError, error, refetch, isFetching } = useAlerts();
  const createAlert = useCreateAlert();
  const updateAlert = useUpdateAlert();
  const deleteAlert = useDeleteAlert();

  const [filter, setFilter] = useState<FilterValue>('active');
  const [formOpen, setFormOpen] = useState(Boolean(searchParams.get('symbol')));
  const [pendingDelete, setPendingDelete] = useState<PriceAlert | null>(null);

  const alerts = useMemo(() => data?.content ?? [], [data]);
  const { data: sparks } = useSparks(alerts.map((alert) => alert.symbol));

  // Watched shares nobody is minding yet: one tap opens the form filled in.
  const { data: watchlist } = useWatchlist();
  const suggestions = useMemo(() => {
    const guarded = new Set(
      alerts.filter((alert) => alert.status === 'ACTIVE').map((alert) => baseSymbol(alert.symbol))
    );
    return (watchlist ?? []).filter((item) => !guarded.has(baseSymbol(item.symbol))).slice(0, 4);
  }, [alerts, watchlist]);
  const openFor = (symbol: string) => {
    setSearchParams({ symbol }, { replace: true });
    setFormOpen(true);
  };
  const activeCount = alerts.filter((alert) => alert.status === 'ACTIVE').length;
  const triggeredCount = alerts.filter((alert) => alert.status === 'TRIGGERED').length;

  const visibleAlerts = useMemo(() => {
    switch (filter) {
      case 'active':
        return alerts.filter((alert) => alert.status === 'ACTIVE');
      case 'triggered':
        return alerts.filter((alert) => alert.status === 'TRIGGERED');
      default:
        return alerts;
    }
  }, [alerts, filter]);

  const handleDelete = async () => {
    if (!pendingDelete) return;
    try {
      await deleteAlert.mutateAsync(pendingDelete.id);
      toast.success(`${pendingDelete.symbol} alarmı silindi`);
      setPendingDelete(null);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const toggleStatus = async (alert: PriceAlert) => {
    const nextStatus = alert.status === 'ACTIVE' ? 'CANCELLED' : 'ACTIVE';
    try {
      await updateAlert.mutateAsync({
        id: alert.id,
        data: { status: nextStatus },
      });
      toast.success(nextStatus === 'ACTIVE' ? 'Alarm yeniden başlatıldı' : 'Alarm durduruldu');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Fiyat Alarmları"
        description="Alarmlar uygulamayı açtığınızda güncel fiyatla denetlenir."
        actions={
          <Button onClick={() => setFormOpen(true)}>
            <BellPlus className="h-4 w-4" aria-hidden="true" />
            <span className="max-sm:sr-only">Yeni Alarm</span>
          </Button>
        }
      />

      {alerts.length > 0 && (
        <Segmented<FilterValue>
          label="Alarm durumu"
          value={filter}
          options={[
            { value: 'active', label: `Aktif ${activeCount}` },
            { value: 'triggered', label: `Tetiklenen ${triggeredCount}` },
            { value: 'all', label: 'Tümü' },
          ]}
          onChange={setFilter}
        />
      )}

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }, (_, index) => (
            <ShimmerBlock key={index} className="h-64 w-full rounded-2xl" />
          ))}
        </div>
      ) : isError ? (
        <Card>
          <ErrorState error={error} onRetry={() => void refetch()} retrying={isFetching} />
        </Card>
      ) : visibleAlerts.length === 0 ? (
        <Card>
          <EmptyState
            icon={BellRing}
            title={filter === 'all' ? 'Henüz alarm kurmadınız' : 'Bu filtrede alarm yok'}
            description="Takip ettiğiniz bir hisse hedef fiyata ulaştığında haberdar olmak için alarm kurun."
            actionLabel="Yeni Alarm Kur"
            onAction={() => setFormOpen(true)}
            secondaryLabel="İzleme Listeme Git"
            onSecondary={() => navigate('/watchlist')}
          />
        </Card>
      ) : (
        // Two alerts share the row; a third column would stand empty.
        <ul
          className={cn('grid gap-4 md:grid-cols-2', visibleAlerts.length > 2 && 'xl:grid-cols-3')}
        >
          {visibleAlerts.map((alert) => (
            <li key={alert.id}>
              <AlertCard
                alert={alert}
                closes={sparkFor(sparks, alert.symbol)}
                onToggle={() => void toggleStatus(alert)}
                onDelete={() => setPendingDelete(alert)}
              />
            </li>
          ))}
        </ul>
      )}

      {!isLoading && !isError && suggestions.length > 0 && (
        <Panel title="Alarmı Olmayan İzledikleriniz">
          <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
            {suggestions.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => openFor(item.symbol)}
                  className="group flex w-full items-center gap-3 rounded-xl border border-border p-3 text-left transition-colors hover:border-primary/40 active:bg-accent"
                >
                  <SymbolMark symbol={item.symbol} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold">{item.symbol}</span>
                    {item.priceAvailable && (
                      <Money
                        value={item.price}
                        currency={item.currency}
                        price
                        className="text-xs text-muted-foreground"
                      />
                    )}
                  </span>
                  <BellPlus
                    className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-primary"
                    aria-hidden="true"
                  />
                  <span className="sr-only">için alarm kur</span>
                </button>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      <AlertFormDialog
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open && searchParams.get('symbol')) {
            searchParams.delete('symbol');
            setSearchParams(searchParams, { replace: true });
          }
        }}
        initialSymbol={searchParams.get('symbol') ?? ''}
        submitting={createAlert.isPending}
        onSubmit={async (values) => {
          await createAlert.mutateAsync(values);
          toast.success(`${values.symbol} için alarm kuruldu`);
          setFormOpen(false);
        }}
      />

      <ConfirmDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => !open && setPendingDelete(null)}
        title="Alarm silinsin mi?"
        description={
          pendingDelete
            ? `${pendingDelete.symbol} için kurduğunuz alarm kalıcı olarak silinecek.`
            : ''
        }
        confirmLabel="Sil"
        destructive
        loading={deleteAlert.isPending}
        onConfirm={handleDelete}
      />
    </div>
  );
}

// ── Card ────────────────────────────────────────────────────────────────────

function AlertCard({
  alert,
  closes,
  onToggle,
  onDelete,
}: {
  alert: PriceAlert;
  closes?: number[];
  onToggle: () => void;
  onDelete: () => void;
}) {
  // Older API responses carry no currency; BIST is the default market.
  const currency = alert.currency ?? 'TRY';
  const active = alert.status === 'ACTIVE';
  const distance = distanceToTarget(alert.currentPrice, alert.targetPrice, alert.direction);
  const status = STATUS_META[alert.status];

  return (
    <Card className="flex h-full flex-col p-5">
      <div className="flex items-start gap-3">
        <Link
          to={`/stocks/${encodeURIComponent(alert.symbol)}`}
          className="group flex min-w-0 flex-1 items-center gap-3"
        >
          <SymbolMark symbol={alert.symbol} />
          <span className="min-w-0">
            <span className="block text-sm font-semibold group-hover:text-primary">
              {displaySymbol(alert.symbol)}
            </span>
            <span className="block truncate text-xs text-muted-foreground">
              {companyName(alert.symbol, alert.symbolName)}
            </span>
          </span>
        </Link>
        {/* "Aktif" is the normal state and the filter already says it. */}
        {!active && <Badge variant={status.variant}>{status.label}</Badge>}
      </div>

      <p className="mt-4 text-lg font-semibold leading-snug">
        {formatPrice(alert.targetPrice, currency)}{' '}
        {alert.direction === 'ABOVE' ? 'üstüne çıkınca' : 'altına inince'}
      </p>

      {alert.currentPrice > 0 && (
        <TargetChart
          values={closes}
          price={alert.currentPrice}
          target={alert.targetPrice}
          className={cn('my-4 mr-1.5', !active && 'opacity-50')}
        />
      )}

      <div className="mt-auto flex items-end justify-between gap-3 border-t border-border pt-4">
        <p className="min-w-0 text-sm">
          {alert.status === 'TRIGGERED' && alert.triggeredAt ? (
            <>
              <span className="block font-medium">{formatDate(alert.triggeredAt)}</span>
              <span className="text-xs text-muted-foreground">
                {alert.triggeredPrice
                  ? `${formatPrice(alert.triggeredPrice, currency)} fiyatla tetiklendi`
                  : 'tarihinde tetiklendi'}
              </span>
            </>
          ) : (
            <>
              <span className="block font-medium" data-numeric="">
                {alert.currentPrice > 0
                  ? `Şimdi ${formatPrice(alert.currentPrice, currency)}`
                  : 'Fiyat alınamadı'}
              </span>
              {distance && (
                <span className="text-xs text-muted-foreground" data-numeric="">
                  {distance.reached
                    ? 'Hedefe ulaştı'
                    : `${formatPercentValue(Math.abs(distance.movePercent), 1)} ${
                        distance.movePercent > 0 ? 'yükselmesi' : 'düşmesi'
                      } gerekiyor`}
                  {active && alert.expiresAt && `, son gün ${formatDate(alert.expiresAt)}`}
                </span>
              )}
            </>
          )}
        </p>

        <div className="-mb-1 -mr-2 flex shrink-0 items-center">
          {(active || alert.status === 'CANCELLED') && (
            // A square read as a checkbox; pause/play says what happens.
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={active ? 'Alarmı durdur' : 'Alarmı yeniden başlat'}
                  onClick={onToggle}
                >
                  {active ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                </Button>
              </TooltipTrigger>
              <TooltipContent>{active ? 'Durdur' : 'Yeniden Başlat'}</TooltipContent>
            </Tooltip>
          )}
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`${alert.symbol} alarmını sil`}
            onClick={onDelete}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}

// ── Create form ─────────────────────────────────────────────────────────────

interface AlertFormValues {
  symbol: string;
  symbolName?: string;
  targetPrice: number;
  direction: AlertDirection;
  expiresAt?: string;
}

function AlertFormDialog({
  open,
  onOpenChange,
  initialSymbol,
  submitting,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialSymbol: string;
  submitting: boolean;
  onSubmit: (values: AlertFormValues) => Promise<void>;
}) {
  const [symbol, setSymbol] = useState(initialSymbol);
  const [symbolName, setSymbolName] = useState('');
  useEffect(() => {
    if (open) setSymbol(initialSymbol);
  }, [open, initialSymbol]);
  const [direction, setDirection] = useState<AlertDirection>('ABOVE');
  const [targetPrice, setTargetPrice] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Showing the live price next to the target makes the threshold meaningful.
  const { data: quote } = useStockQuote(symbol || undefined);

  const reset = () => {
    setSymbol('');
    setSymbolName('');
    setDirection('ABOVE');
    setTargetPrice('');
    setExpiresAt('');
    setErrors({});
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const nextErrors: Record<string, string> = {};
    if (!symbol) nextErrors.symbol = 'Bir hisse seçin';
    const price = Number(targetPrice.replace(',', '.'));
    if (!Number.isFinite(price) || price <= 0)
      nextErrors.targetPrice = 'Geçerli bir hedef fiyat girin';
    if (expiresAt && expiresAt <= TODAY_ISO())
      nextErrors.expiresAt = 'Bitiş tarihi gelecekte olmalı';

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    try {
      await onSubmit({
        symbol,
        symbolName: symbolName || undefined,
        targetPrice: price,
        direction,
        expiresAt: expiresAt || undefined,
      });
      reset();
    } catch (err) {
      setErrors({ form: getApiErrorMessage(err) });
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) reset();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Yeni Fiyat Alarmı</DialogTitle>
          <DialogDescription>
            Hedef fiyata ulaşıldığında bildirim listenize bir kayıt düşer.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <SymbolSearch
            label="Hisse"
            value={symbol}
            error={errors.symbol}
            onSelect={(result) => {
              setSymbol(result.symbol);
              setSymbolName(result.name);
              setErrors((prev) => ({ ...prev, symbol: '' }));
            }}
            onClear={() => {
              setSymbol('');
              setSymbolName('');
            }}
          />

          {quote && quote.price > 0 && (
            <p className="rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground">
              Güncel fiyat:{' '}
              <Money
                value={quote.price}
                currency={quote.currency}
                price
                className="font-medium text-foreground"
              />
            </p>
          )}

          <fieldset>
            <legend className="mb-1.5 text-sm font-medium">Koşul</legend>
            <div className="grid grid-cols-2 gap-2">
              {(['ABOVE', 'BELOW'] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setDirection(value)}
                  aria-pressed={direction === value}
                  className={cn(
                    'flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors',
                    direction === value
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border text-muted-foreground hover:bg-accent'
                  )}
                >
                  {value === 'ABOVE' ? (
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  )}
                  {value === 'ABOVE' ? 'Üstüne Çıkarsa' : 'Altına İnerse'}
                </button>
              ))}
            </div>
          </fieldset>

          <div>
            <Label htmlFor="alert-target">Hedef Fiyat</Label>
            <Input
              id="alert-target"
              inputMode="decimal"
              placeholder="Örn. 285,50"
              value={targetPrice}
              onChange={(event) => setTargetPrice(event.target.value)}
              error={errors.targetPrice}
              className="mt-1.5"
            />
          </div>

          <div>
            <Label htmlFor="alert-expiry">Son Geçerlilik Tarihi (İsteğe Bağlı)</Label>
            <Input
              id="alert-expiry"
              type="date"
              min={TODAY_ISO()}
              value={expiresAt}
              onChange={(event) => setExpiresAt(event.target.value)}
              error={errors.expiresAt}
              className="mt-1.5"
            />
          </div>

          {errors.form && (
            <p role="alert" className="text-sm text-danger">
              {errors.form}
            </p>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Vazgeç
            </Button>
            <Button type="submit" loading={submitting}>
              Alarmı Kur
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
