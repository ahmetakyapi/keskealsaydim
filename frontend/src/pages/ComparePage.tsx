import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import {
  ArrowLeftRight,
  Check,
  ChevronLeft,
  ChevronRight,
  GitCompare,
  History,
  Save,
  Share2,
  Star,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Panel } from '@/components/ui/panel';
import { Segmented } from '@/components/ui/segmented';
import { SymbolMark } from '@/components/ui/symbol-mark';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { ShimmerBlock, ShimmerRow } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { SentenceSlot, SymbolPicker } from '@/components/wish/SentenceSlot';
import { displaySymbol } from '@/lib/symbols';
import { PairScene, SUNS } from '@/components/compare/PairScene';
import { CompareResultView } from '@/components/compare/CompareResultView';
import {
  useCompare,
  useCompareHistory,
  useDeleteScenario,
  useShowcase,
  useUpdateScenario,
} from '@/hooks/useQueries';
import { useAuthStore } from '@/stores/authStore';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { getApiErrorMessage } from '@/lib/api-error';
import {
  cn,
  formatDate,
  formatLongDate,
  formatQuantity,
  formatNumber,
  formatWholeLira,
  subtractMonths,
  subtractYears,
  toISODate,
  TODAY_ISO,
} from '@/lib/utils';
import type { AmountType, CompareResponse, SavedScenario } from '@/types';

const PRESETS = [
  { label: '6 Ay', months: 6 },
  { label: '1 Yıl', months: 12 },
  { label: '3 Yıl', months: 36 },
  { label: '5 Yıl', months: 60 },
] as const;

const MIN_START_DATE = '1990-01-01';

interface FormState {
  symbolA: string;
  symbolAName: string;
  symbolB: string;
  symbolBName: string;
  startDate: string;
  endDate: string;
  amount: string;
  amountType: AmountType;
}

function presetStart(months: number): string {
  const today = new Date();
  return toISODate(
    months >= 12 ? subtractYears(today, months / 12) : subtractMonths(today, months)
  );
}

function parseAmount(text: string): number {
  return Number(text.replace(/\./g, '').replace(',', '.'));
}

function askKey(form: FormState): string {
  return [
    form.symbolA,
    form.symbolB,
    form.startDate,
    form.endDate,
    form.amount,
    form.amountType,
  ].join('|');
}

/** "3 yıl önce" for a ready period, the date itself otherwise. */
function periodText(preset: number | null, start: string, end: string): string {
  if (end !== TODAY_ISO()) return `${formatDate(start)} ile ${formatDate(end)} arasında`;
  if (preset) return preset < 12 ? `${preset} ay önce` : `${preset / 12} yıl önce`;
  return `${formatLongDate(start)} günü`;
}

function amountText(amount: number, type: AmountType): string {
  if (!Number.isFinite(amount) || amount <= 0) return 'bir tutar';
  return type === 'MONEY' ? formatWholeLira(amount) : `${formatQuantity(amount)} adet`;
}

export default function ComparePage() {
  useDocumentTitle('Karşılaştır');
  const [searchParams, setSearchParams] = useSearchParams();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const [form, setForm] = useState<FormState>(() => ({
    symbolA: searchParams.get('a') ?? searchParams.get('symbol') ?? '',
    symbolAName: '',
    symbolB: searchParams.get('b') ?? '',
    symbolBName: '',
    startDate: searchParams.get('from') ?? presetStart(12),
    endDate: searchParams.get('to') ?? TODAY_ISO(),
    amount: searchParams.get('amount') ?? '10000',
    amountType: 'MONEY',
  }));

  // A link that already names both stocks — a landing page "popular
  // comparison", the URL this page writes after a run, a refresh — promises
  // an answer. It used to open on a filled form and an empty result.
  const openedWithPair = useRef(Boolean(searchParams.get('a') && searchParams.get('b')));

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<CompareResponse | null>(null);
  const [saveOpen, setSaveOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const compare = useCompare();
  /** The inputs behind the result on screen. */
  const askedRef = useRef('');

  const setField = useCallback(<K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: '' }));
  }, []);

  const activePreset = useMemo(
    () => PRESETS.find((preset) => presetStart(preset.months) === form.startDate)?.months ?? null,
    [form.startDate]
  );

  const validate = (): boolean => {
    const next: Record<string, string> = {};

    if (!form.symbolA) next.symbolA = 'Bir hisse seçin';
    if (!form.symbolB) next.symbolB = 'Karşılaştırılacak hisseyi seçin';
    if (form.symbolA && form.symbolA === form.symbolB) {
      next.symbolB = 'İki farklı hisse seçin';
    }

    if (!form.startDate) {
      next.startDate = 'Başlangıç tarihi gerekli';
    } else if (form.startDate < MIN_START_DATE) {
      next.startDate = '1990 öncesi için veri bulunmuyor';
    } else if (form.startDate >= form.endDate) {
      next.startDate = 'Başlangıç, bitişten önce olmalı';
    }

    if (form.endDate > TODAY_ISO()) {
      next.endDate = 'Bitiş tarihi bugünden sonra olamaz';
    }

    const amount = parseAmount(form.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      next.amount =
        form.amountType === 'MONEY' ? 'Geçerli bir tutar girin' : 'Geçerli bir adet girin';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const runCompare = async (options: { save?: boolean; title?: string } = {}) => {
    if (!validate()) return;
    askedRef.current = askKey(form);

    const amount = parseAmount(form.amount);

    try {
      const response = await compare.mutateAsync({
        symbolA: form.symbolA,
        symbolAName: form.symbolAName || undefined,
        symbolB: form.symbolB,
        symbolBName: form.symbolBName || undefined,
        startDate: form.startDate,
        endDate: form.endDate,
        amount,
        amountType: form.amountType,
        title: options.title,
        saveScenario: Boolean(options.save),
      });

      setResult(response);
      setShareUrl(
        response.shareToken ? `${window.location.origin}/s/${response.shareToken}` : null
      );

      // Put the scenario in the URL so a refresh or a back-navigation does not
      // wipe the result the user just produced.
      setSearchParams(
        {
          a: response.symbolA,
          b: response.symbolB,
          from: response.startDate,
          to: response.endDate,
          amount: String(response.amount),
        },
        { replace: true }
      );

      if (options.save) {
        toast.success('Senaryo kaydedildi');
        setSaveOpen(false);
      }
    } catch (err) {
      askedRef.current = '';
      // The old answer no longer matches the sentence above it.
      if (!options.save) setResult(null);
      toast.error(getApiErrorMessage(err));
    }
  };

  const runCompareRef = useRef(runCompare);
  runCompareRef.current = runCompare;

  useEffect(() => {
    if (!openedWithPair.current) return;
    // Deferred a tick: a mutation fired while the component is still being
    // mounted (StrictMode mounts twice) loses its observer and stays
    // "pending" forever, hiding the result behind the skeleton.
    const timer = window.setTimeout(() => {
      openedWithPair.current = false;
      void runCompareRef.current();
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // Quick picks compute straight away; the effect waits for the form state
  // they just set.
  const [rerun, setRerun] = useState(0);
  const maybeRunRef = useRef<() => void>(() => undefined);
  maybeRunRef.current = () => {
    if (form.symbolA && form.symbolB && askedRef.current !== askKey(form)) void runCompare();
  };
  useEffect(() => {
    if (rerun > 0) maybeRunRef.current();
  }, [rerun]);

  // The dashboard links straight to the saved list.
  const wantsHistory = searchParams.get('tab') === 'gecmis';
  useEffect(() => {
    if (wantsHistory) document.getElementById('gecmis')?.scrollIntoView({ block: 'start' });
  }, [wantsHistory]);

  // Closing a word's picker answers straight away once both shares are named;
  // the last run's inputs are kept so an unchanged sentence asks nothing.
  const autoRun = () => setRerun((current) => current + 1);
  const firstError = Object.values(errors).find(Boolean);

  const openPair = (a: string, b: string, years: number) => {
    setForm((current) => ({
      ...current,
      symbolA: a,
      symbolAName: '',
      symbolB: b,
      symbolBName: '',
      startDate: presetStart(years * 12),
      endDate: TODAY_ISO(),
    }));
    setErrors({});
    setRerun((current) => current + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSwap = () => {
    setForm((current) => ({
      ...current,
      symbolA: current.symbolB,
      symbolAName: current.symbolBName,
      symbolB: current.symbolA,
      symbolBName: current.symbolAName,
    }));
    // The finished result belongs to the old ordering; keeping it on screen
    // next to swapped inputs is how the labels used to end up wrong.
    setResult(null);
    setShareUrl(null);
    autoRun();
  };

  const handleCopyShare = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
      toast.success('Bağlantı kopyalandı');
    } catch {
      toast.error('Bağlantı kopyalanamadı', { description: shareUrl });
    }
  };

  const loadScenario = (scenario: SavedScenario) => {
    const next: FormState = {
      symbolA: scenario.symbolA,
      symbolAName: scenario.symbolAName,
      symbolB: scenario.symbolB,
      symbolBName: scenario.symbolBName,
      startDate: scenario.startDate,
      endDate: scenario.endDate ?? TODAY_ISO(),
      amount: String(scenario.amount),
      amountType: scenario.amountType,
    };
    setForm(next);
    setErrors({});
    askedRef.current = askKey(next);

    // The stored result is the answer; re-running it would be five extra
    // requests for a number we already have.
    setResult({
      scenarioId: scenario.id,
      shareToken: scenario.shareToken ?? undefined,
      symbolA: scenario.symbolA,
      symbolAName: scenario.symbolAName,
      symbolB: scenario.symbolB,
      symbolBName: scenario.symbolBName,
      startDate: scenario.startDate,
      endDate: scenario.endDate ?? scenario.startDate,
      amount: scenario.amount,
      amountType: scenario.amountType,
      title: scenario.title ?? undefined,
      result: scenario.result,
    });
    setShareUrl(scenario.shareToken ? `${window.location.origin}/s/${scenario.shareToken}` : null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-5">
      <h1 className="sr-only">Karşılaştır</h1>

      <section aria-label="Karşılaştırma cümlesi" className="pb-3 pt-1 sm:pb-5 sm:pt-3">
        <p className="wish-sm max-w-5xl">
          Keşke{' '}
          <SentenceSlot
            label="Dönem"
            error={errors.startDate || errors.endDate}
            onClose={autoRun}
            content={(close) => (
              <div className="space-y-4">
                <Segmented
                  label="Hazır dönemler"
                  fill
                  value={activePreset}
                  options={PRESETS.map((preset) => ({
                    value: preset.months,
                    label: preset.label,
                  }))}
                  onChange={(months) => {
                    setField('startDate', presetStart(months));
                    setField('endDate', TODAY_ISO());
                    close();
                  }}
                />
                <div>
                  <Label htmlFor="compare-start">Alış Tarihi</Label>
                  <Input
                    id="compare-start"
                    type="date"
                    min={MIN_START_DATE}
                    max={form.endDate}
                    value={form.startDate}
                    onChange={(event) => setField('startDate', event.target.value)}
                    error={errors.startDate}
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label htmlFor="compare-end">Bitiş Tarihi</Label>
                  <Input
                    id="compare-end"
                    type="date"
                    min={form.startDate}
                    max={TODAY_ISO()}
                    value={form.endDate}
                    onChange={(event) => setField('endDate', event.target.value)}
                    error={errors.endDate}
                    className="mt-1.5"
                  />
                </div>
              </div>
            )}
          >
            {periodText(activePreset, form.startDate, form.endDate)}
          </SentenceSlot>{' '}
          <SentenceSlot
            label="Tutar"
            error={errors.amount}
            onClose={autoRun}
            content={(close) => (
              <form
                className="space-y-4"
                onSubmit={(event) => {
                  event.preventDefault();
                  close();
                }}
              >
                <Segmented<AmountType>
                  label="Hesaplama birimi"
                  fill
                  value={form.amountType}
                  options={[
                    { value: 'MONEY', label: 'Tutar' },
                    { value: 'QUANTITY', label: 'Adet' },
                  ]}
                  onChange={(value) => setField('amountType', value)}
                />
                <div>
                  <Label htmlFor="compare-amount">
                    {form.amountType === 'MONEY' ? 'Yatırım Tutarı (₺)' : 'Hisse Adedi'}
                  </Label>
                  <Input
                    id="compare-amount"
                    inputMode="decimal"
                    value={form.amount}
                    onChange={(event) => setField('amount', event.target.value)}
                    error={errors.amount}
                    className="mt-1.5"
                  />
                </div>
                <Button type="submit" className="w-full">
                  Uygula
                </Button>
              </form>
            )}
          >
            {amountText(parseAmount(form.amount), form.amountType)}
          </SentenceSlot>{' '}
          {form.amountType === 'MONEY' && 'ile '}
          <SentenceSlot
            label="Aldığınız hisse"
            tone="a"
            error={errors.symbolA}
            onClose={autoRun}
            content={(close) => (
              <SymbolPicker
                label="Aldığınız Hisse"
                value={form.symbolA}
                exclude={form.symbolB}
                onPick={(symbol, name) => {
                  setField('symbolA', symbol);
                  setField('symbolAName', name);
                  close();
                }}
              />
            )}
          >
            {form.symbolA ? displaySymbol(form.symbolA) : 'aldığım hisse'}
          </SentenceSlot>{' '}
          yerine{' '}
          <SentenceSlot
            label="Alabileceğiniz hisse"
            tone="b"
            error={errors.symbolB}
            onClose={autoRun}
            content={(close) => (
              <SymbolPicker
                label="Alabileceğiniz Hisse"
                value={form.symbolB}
                exclude={form.symbolA}
                onPick={(symbol, name) => {
                  setField('symbolB', symbol);
                  setField('symbolBName', name);
                  close();
                }}
              />
            )}
          >
            {form.symbolB ? displaySymbol(form.symbolB) : 'başka bir hisse'}
          </SentenceSlot>{' '}
          alsaydım.
        </p>

        {firstError && (
          <p role="alert" className="mt-4 text-sm font-medium text-danger">
            {firstError}
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {/* Changing a word reruns by itself, so an answered sentence needs no button. */}
          {!result && (
            <Button onClick={() => void runCompare()} loading={compare.isPending}>
              {!compare.isPending && <GitCompare className="h-4 w-4" aria-hidden="true" />}
              Karşılaştır
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            className={cn('text-muted-foreground', result && '-ml-4')}
            onClick={handleSwap}
            disabled={!form.symbolA && !form.symbolB}
          >
            <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
            Yer Değiştir
          </Button>
        </div>
      </section>

      {compare.isPending && (
        <Card>
          <CardContent className="space-y-5 pt-6">
            <ShimmerBlock className="h-16 w-2/3 rounded-xl" />
            <ShimmerBlock className="h-20 w-full rounded-xl" />
            <ShimmerBlock className="h-[20rem] w-full rounded-xl" />
          </CardContent>
        </Card>
      )}

      {!compare.isPending && result && (
        <CompareResultView
          symbolA={result.symbolA}
          symbolAName={result.symbolAName}
          symbolB={result.symbolB}
          symbolBName={result.symbolBName}
          startDate={result.startDate}
          endDate={result.endDate}
          amount={result.amount}
          amountType={result.amountType}
          result={result.result}
          actions={
            <>
              {isAuthenticated && !result.scenarioId && (
                <Button
                  variant="outline"
                  className="bg-background"
                  onClick={() => setSaveOpen(true)}
                >
                  <Save className="h-4 w-4" aria-hidden="true" />
                  Kaydet ve Paylaş
                </Button>
              )}
              {shareUrl && (
                <Button variant="outline" onClick={() => void handleCopyShare()}>
                  {copied ? (
                    <Check className="h-4 w-4 text-success" aria-hidden="true" />
                  ) : (
                    <Share2 className="h-4 w-4" aria-hidden="true" />
                  )}
                  {copied ? 'Kopyalandı' : 'Bağlantıyı Kopyala'}
                </Button>
              )}
            </>
          }
        />
      )}

      {!compare.isPending && !result && <PairIdeas onPick={openPair} />}

      {isAuthenticated && <ScenarioHistory onLoad={loadScenario} />}

      <SaveScenarioDialog
        open={saveOpen}
        onOpenChange={setSaveOpen}
        defaultTitle={result ? scenarioTitle(result) : ''}
        submitting={compare.isPending}
        onSubmit={(title) => runCompare({ save: true, title })}
      />
    </div>
  );
}

/** "GARAN yerine SISE" reads as the question the scenario asked. */
function scenarioTitle(item: { title?: string | null; symbolA: string; symbolB: string }): string {
  return item.title || `${item.symbolA} yerine ${item.symbolB}`;
}

/** Before the first run: real pairs to open instead of an empty card. */
function PairIdeas({ onPick }: { onPick: (a: string, b: string, years: number) => void }) {
  const showcase = useShowcase();
  if (showcase.isError) return null;

  return (
    <section>
      <h2 className="display-sm mb-4 text-lg">Bir Örnekle Başlayın</h2>
      <div className="grid gap-x-5 gap-y-9 sm:grid-cols-2">
        {showcase.data
          ? showcase.data.pairs
              .slice(0, 4)
              .map((pair, index) => (
                <PairScene
                  key={`${pair.symbolA}-${pair.symbolB}`}
                  pair={pair}
                  amount={showcase.data.amount}
                  sun={SUNS[index]}
                  hint="Bu ikiliyi karşılaştır"
                  onPick={() => onPick(pair.symbolA, pair.symbolB, pair.years)}
                />
              ))
          : SUNS.map((_, index) => (
              <ShimmerBlock key={index} className="aspect-[16/10] w-full rounded-[2rem]" />
            ))}
      </div>
    </section>
  );
}

// ── Saved scenarios ─────────────────────────────────────────────────────────

function ScenarioHistory({ onLoad }: { onLoad: (scenario: SavedScenario) => void }) {
  const [page, setPage] = useState(0);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<SavedScenario | null>(null);

  const { data, isLoading, isError, error, refetch, isFetching } = useCompareHistory(
    page,
    10,
    favoritesOnly
  );
  const updateScenario = useUpdateScenario();
  const deleteScenario = useDeleteScenario();

  const scenarios = data?.content ?? [];
  const totalPages = data?.totalPages ?? 0;

  const handleDelete = async () => {
    if (!pendingDelete) return;
    try {
      await deleteScenario.mutateAsync(pendingDelete.id);
      toast.success('Senaryo silindi');
      setPendingDelete(null);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <div id="gecmis" className="scroll-mt-24">
      <Panel
        title="Kayıtlı Senaryolarım"
        actions={
          <Segmented
            label="Senaryo filtresi"
            value={favoritesOnly ? 'favorites' : 'all'}
            options={[
              { value: 'all', label: 'Tümü' },
              { value: 'favorites', label: 'Favoriler' },
            ]}
            onChange={(value) => {
              setFavoritesOnly(value === 'favorites');
              setPage(0);
            }}
          />
        }
      >
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }, (_, index) => (
              <ShimmerRow key={`scenario-skeleton-${index}`} />
            ))}
          </div>
        ) : isError ? (
          <ErrorState error={error} onRetry={() => void refetch()} retrying={isFetching} compact />
        ) : scenarios.length === 0 ? (
          <EmptyState
            icon={History}
            compact
            title={favoritesOnly ? 'Favori senaryonuz yok' : 'Henüz senaryo kaydetmediniz'}
            description="Bir karşılaştırma yapıp kaydettiğinizde burada birikir, bağlantısını paylaşabilirsiniz."
          />
        ) : (
          <ul className="divide-y divide-border">
            {scenarios.map((scenario) => {
              const { symbolA: legA, symbolB: legB, difference } = scenario.result;
              const winnerIsB = difference.winnerSymbol === 'B';

              return (
                <li key={scenario.id} className="flex items-center gap-1 py-1">
                  <button
                    type="button"
                    onClick={() => onLoad(scenario)}
                    className="-ml-2 flex min-w-0 flex-1 items-center gap-3 rounded-xl px-2 py-2.5 text-left transition-colors hover:bg-accent/60 active:bg-accent"
                  >
                    <span className="hidden shrink-0 -space-x-2 sm:flex" aria-hidden="true">
                      <SymbolMark symbol={scenario.symbolA} />
                      <SymbolMark symbol={scenario.symbolB} className="ring-2 ring-card" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block line-clamp-2 text-sm font-semibold">
                        {scenarioTitle(scenario)}
                      </span>
                      <span className="block sm:truncate text-xs text-muted-foreground">
                        {formatDate(scenario.startDate)}
                        {scenario.amountType === 'MONEY'
                          ? `, ${formatWholeLira(scenario.amount)}`
                          : `, ${formatNumber(scenario.amount, 0)} adet`}
                      </span>
                    </span>
                    <span className="shrink-0 text-right">
                      <span
                        className={cn(
                          'block text-sm font-semibold',
                          winnerIsB ? 'text-secondary' : 'text-primary'
                        )}
                      >
                        {winnerIsB ? scenario.symbolB : scenario.symbolA} önde
                      </span>
                      <span className="block text-xs text-muted-foreground" data-numeric="">
                        {formatWholeLira(Math.abs(legB.endValue - legA.endValue))} fark
                      </span>
                    </span>
                  </button>

                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={scenario.isFavorite ? 'Favorilerden çıkar' : 'Favorilere ekle'}
                    aria-pressed={scenario.isFavorite}
                    onClick={() =>
                      updateScenario.mutate({
                        id: scenario.id,
                        data: { isFavorite: !scenario.isFavorite },
                      })
                    }
                  >
                    <Star
                      className={cn('h-4 w-4', scenario.isFavorite && 'fill-warning text-warning')}
                    />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`${scenarioTitle(scenario)} senaryosunu sil`}
                    onClick={() => setPendingDelete(scenario)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </li>
              );
            })}
          </ul>
        )}

        {totalPages > 1 && (
          <nav className="mt-4 flex items-center justify-between" aria-label="Senaryo sayfaları">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 0}
              onClick={() => setPage((current) => Math.max(0, current - 1))}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              Önceki
            </Button>
            <span className="text-sm text-muted-foreground">
              Sayfa {page + 1} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages - 1}
              onClick={() => setPage((current) => current + 1)}
            >
              Sonraki
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </nav>
        )}
      </Panel>

      <ConfirmDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => !open && setPendingDelete(null)}
        title="Senaryo silinsin mi?"
        description={
          pendingDelete
            ? `“${scenarioTitle(pendingDelete)}” kalıcı olarak silinecek. Varsa paylaşım bağlantısı da çalışmayı bırakır.`
            : ''
        }
        confirmLabel="Sil"
        destructive
        loading={deleteScenario.isPending}
        onConfirm={handleDelete}
      />
    </div>
  );
}

function SaveScenarioDialog({
  open,
  onOpenChange,
  defaultTitle,
  submitting,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultTitle: string;
  submitting: boolean;
  onSubmit: (title: string) => void | Promise<void>;
}) {
  const [title, setTitle] = useState(defaultTitle);

  useEffect(() => {
    if (open) setTitle(defaultTitle);
  }, [open, defaultTitle]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Senaryoyu Kaydet</DialogTitle>
          <DialogDescription>
            Kaydedilen senaryolar geçmişinizde saklanır ve paylaşılabilir bir bağlantı alır.
          </DialogDescription>
        </DialogHeader>

        <div>
          <Label htmlFor="scenario-title">Başlık</Label>
          <Input
            id="scenario-title"
            value={title}
            maxLength={255}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Örn. THYAO yerine ASELS alsaydım"
            className="mt-1.5"
          />
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Vazgeç
          </Button>
          <Button loading={submitting} onClick={() => void onSubmit(title.trim())}>
            Kaydet
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
