import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  BellPlus,
  GitCompare,
  LayoutGrid,
  List,
  MoreVertical,
  NotebookPen,
  Plus,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { PageHeader } from '@/components/ui/page-header';
import { RangeBar } from '@/components/ui/range-bar';
import { ShimmerTable } from '@/components/ui/skeleton';
import { SortMenu } from '@/components/ui/sort-menu';
import { Sparkline } from '@/components/ui/sparkline';
import { SymbolMark } from '@/components/ui/symbol-mark';
import { SymbolListHead, SymbolRow } from '@/components/ui/symbol-row';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ChangeBadge, Money, UnavailableValue } from '@/components/ui/value';
import { SymbolSearch } from '@/components/SymbolSearch';
import {
  useAddWatchlistItem,
  useRemoveWatchlistItem,
  useSparks,
  useUpdateWatchlistItem,
  useWatchlist,
} from '@/hooks/useQueries';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useNow } from '@/hooks/useNow';
import { getApiErrorMessage } from '@/lib/api-error';
import { sparkFor } from '@/lib/spark';
import { companyName } from '@/lib/symbols';
import { formatPrice, updatedLabel, matchesQuery } from '@/lib/utils';
import type { WatchlistItem } from '@/types';

type SortKey = 'order' | 'changeDesc' | 'changeAsc' | 'symbol';
type ViewMode = 'list' | 'grid';

const SORT_OPTIONS: ReadonlyArray<{ value: SortKey; label: string }> = [
  { value: 'order', label: 'Eklenme Sırası' },
  { value: 'changeDesc', label: 'En Çok Yükselenler' },
  { value: 'changeAsc', label: 'En Çok Düşenler' },
  { value: 'symbol', label: 'Sembole Göre' },
];

export default function WatchlistPage() {
  useDocumentTitle('İzleme Listem');
  const navigate = useNavigate();
  const now = useNow(30_000);

  const { data, isLoading, isError, error, refetch, isFetching, dataUpdatedAt } = useWatchlist();
  const removeItem = useRemoveWatchlistItem();

  const [query, setQuery] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('order');
  const [view, setView] = useState<ViewMode>('list');
  const [addOpen, setAddOpen] = useState(false);
  const [editingNotes, setEditingNotes] = useState<WatchlistItem | null>(null);
  const [pendingDelete, setPendingDelete] = useState<WatchlistItem | null>(null);

  const items = useMemo(() => data ?? [], [data]);

  const visibleItems = useMemo(() => {
    const filtered = items.filter(
      (item) => matchesQuery(item.symbol, query) || matchesQuery(item.symbolName, query)
    );

    return [...filtered].sort((a, b) => {
      switch (sortKey) {
        case 'changeDesc':
          return b.changePercent - a.changePercent;
        case 'changeAsc':
          return a.changePercent - b.changePercent;
        case 'symbol':
          return a.symbol.localeCompare(b.symbol, 'tr');
        default:
          return a.displayOrder - b.displayOrder;
      }
    });
  }, [items, query, sortKey]);

  const { data: sparks } = useSparks(items.map((item) => item.symbol));

  const handleDelete = async () => {
    if (!pendingDelete) return;
    try {
      await removeItem.mutateAsync(pendingDelete.id);
      toast.success(`${pendingDelete.symbol} listeden çıkarıldı`);
      setPendingDelete(null);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const menuFor = (item: WatchlistItem) => (
    <WatchMenu
      item={item}
      onEditNotes={() => setEditingNotes(item)}
      onDelete={() => setPendingDelete(item)}
    />
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="İzleme Listem"
        meta={
          data && (
            <span className="text-xs text-muted-foreground">
              {updatedLabel(dataUpdatedAt, now)}
            </span>
          )
        }
        actions={
          <Button onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span className="max-sm:sr-only">Hisse Ekle</span>
          </Button>
        }
      />

      {items.length > 0 && (
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1 sm:max-w-xs">
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Listede ara"
              aria-label="İzleme listesinde ara"
              icon={<Search className="h-4 w-4" />}
            />
          </div>
          <span className="hidden flex-1 sm:block" />
          <SortMenu value={sortKey} options={SORT_OPTIONS} onChange={setSortKey} />
          <div className="flex rounded-xl border border-border p-0.5">
            {(
              [
                { value: 'list', label: 'Liste görünümü', icon: List },
                { value: 'grid', label: 'Kart görünümü', icon: LayoutGrid },
              ] as const
            ).map((option) => (
              <Button
                key={option.value}
                variant="ghost"
                className={view === option.value ? 'bg-accent' : undefined}
                size="icon-sm"
                onClick={() => setView(option.value)}
                aria-label={option.label}
                aria-pressed={view === option.value}
              >
                <option.icon className="h-4 w-4" />
              </Button>
            ))}
          </div>
        </div>
      )}

      {isLoading ? (
        <Card className="p-5 sm:p-6">
          <ShimmerTable rows={5} />
        </Card>
      ) : isError ? (
        <Card>
          <ErrorState
            error={error}
            title="İzleme listesi yüklenemedi"
            onRetry={() => void refetch()}
            retrying={isFetching}
          />
        </Card>
      ) : items.length === 0 ? (
        <Card>
          <EmptyState
            icon={Star}
            title="İzleme listeniz boş"
            description="Takip etmek istediğiniz hisseleri ekleyin; fiyatı, son bir ayı ve yıllık aralığı tek ekranda görün."
            actionLabel="Hisse Ekle"
            onAction={() => setAddOpen(true)}
            secondaryLabel="Piyasaya Göz At"
            onSecondary={() => navigate('/market')}
          />
        </Card>
      ) : visibleItems.length === 0 ? (
        <Card>
          <p className="py-12 text-center text-sm text-muted-foreground">
            “{query}” için sonuç bulunamadı.
          </p>
        </Card>
      ) : view === 'list' ? (
        <Card className="px-5 py-2 sm:px-6">
          <SymbolListHead
            figures="Fiyat ve Bugün"
            figuresClassName="w-32"
            withActions
            columns={<span className="hidden w-52 px-4 xl:block">52 Hafta</span>}
          />
          <ul className="divide-y divide-border/70">
            {visibleItems.map((item) => (
              <li key={item.id} className="py-1">
                <SymbolRow
                  symbol={item.symbol}
                  detail={item.notes || companyName(item.symbol, item.symbolName)}
                  spark={sparkFor(sparks, item.symbol)}
                  columns={
                    <span className="hidden w-52 px-4 xl:block">
                      {item.priceAvailable && <YearRange item={item} compact />}
                    </span>
                  }
                  className="[&>span:last-child]:sm:w-32"
                  actions={menuFor(item)}
                >
                  <WatchPrice item={item} />
                </SymbolRow>
              </li>
            ))}
          </ul>
        </Card>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visibleItems.map((item) => (
            <li key={item.id}>
              <Card className="relative h-full p-5" interactive>
                {/* The card is one link; the menu floats above it. */}
                <Link
                  to={`/stocks/${encodeURIComponent(item.symbol)}`}
                  className="flex h-full flex-col rounded-lg after:absolute after:inset-0"
                >
                  <span className="flex items-center gap-3 pr-10">
                    <SymbolMark symbol={item.symbol} />
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold">{item.symbol}</span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {companyName(item.symbol, item.symbolName)}
                      </span>
                    </span>
                  </span>
                  <Sparkline values={sparkFor(sparks, item.symbol)} className="my-5 h-20 w-full" />
                  <span className="mt-auto flex items-center justify-between gap-3">
                    <WatchPrice item={item} large />
                  </span>
                  {item.notes && (
                    <span className="mt-3 block border-t border-border pt-3 text-xs text-muted-foreground">
                      {item.notes}
                    </span>
                  )}
                </Link>
                <span className="absolute right-3 top-4 z-10">{menuFor(item)}</span>
              </Card>
            </li>
          ))}
        </ul>
      )}

      <AddWatchDialog open={addOpen} onOpenChange={setAddOpen} existing={items} />
      <NotesDialog item={editingNotes} onClose={() => setEditingNotes(null)} />

      <ConfirmDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => !open && setPendingDelete(null)}
        title="Listeden çıkarılsın mı?"
        description={
          pendingDelete
            ? `${pendingDelete.symbol} izleme listenizden kaldırılacak. Portföyünüzdeki pozisyonlar etkilenmez.`
            : ''
        }
        confirmLabel="Çıkar"
        destructive
        loading={removeItem.isPending}
        onConfirm={handleDelete}
      />
    </div>
  );
}

// ── Rows ────────────────────────────────────────────────────────────────────

function WatchPrice({ item, large }: { item: WatchlistItem; large?: boolean }) {
  if (!item.priceAvailable) return <UnavailableValue />;
  return (
    <>
      <Money
        value={item.price}
        currency={item.currency}
        price
        className={large ? 'text-xl font-semibold' : 'text-sm font-semibold'}
      />
      <ChangeBadge value={item.changePercent} size="sm" />
    </>
  );
}

function YearRange({ item, compact }: { item: WatchlistItem; compact?: boolean }) {
  return (
    <RangeBar
      low={item.week52Low}
      high={item.week52High}
      value={item.price}
      format={(value) => formatPrice(value, item.currency)}
      label="52 haftalık aralık"
      compact={compact}
    />
  );
}

function WatchMenu({
  item,
  onEditNotes,
  onDelete,
}: {
  item: WatchlistItem;
  onEditNotes: () => void;
  onDelete: () => void;
}) {
  const navigate = useNavigate();
  const symbol = encodeURIComponent(item.symbol);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={`${item.symbol} işlemleri`}>
          <MoreVertical className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={() => navigate(`/compare?a=${symbol}`)}>
          <GitCompare className="h-4 w-4" aria-hidden="true" />
          Karşılaştır
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => navigate(`/alerts?symbol=${symbol}`)}>
          <BellPlus className="h-4 w-4" aria-hidden="true" />
          Fiyat Alarmı Kur
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => navigate(`/portfolio?add=${symbol}`)}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Portföye Ekle
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={onEditNotes}>
          <NotebookPen className="h-4 w-4" aria-hidden="true" />
          {item.notes ? 'Notu Düzenle' : 'Not Ekle'}
        </DropdownMenuItem>
        <DropdownMenuItem destructive onSelect={onDelete}>
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          Listeden Çıkar
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// ── Dialogs ─────────────────────────────────────────────────────────────────

function AddWatchDialog({
  open,
  onOpenChange,
  existing,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  existing: WatchlistItem[];
}) {
  const addItem = useAddWatchlistItem();
  const [symbol, setSymbol] = useState('');
  const [symbolName, setSymbolName] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');

  const alreadyAdded = existing.some(
    (item) => item.symbol.toUpperCase() === symbol.toUpperCase().replace(/\.IS$/, '')
  );

  const reset = () => {
    setSymbol('');
    setSymbolName('');
    setNotes('');
    setFormError('');
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!symbol) {
      setFormError('Bir hisse seçin');
      return;
    }
    if (alreadyAdded) {
      setFormError('Bu hisse zaten listenizde');
      return;
    }

    try {
      await addItem.mutateAsync({
        symbol,
        symbolName,
        notes: notes || undefined,
      });
      toast.success(`${symbol} izleme listesine eklendi`);
      reset();
      onOpenChange(false);
    } catch (err) {
      setFormError(getApiErrorMessage(err));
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
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Hisse Ekle</DialogTitle>
          <DialogDescription>
            Listeden seçin. Fiyat verisi bulunamayan semboller eklenemez.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <SymbolSearch
            label="Hisse"
            value={symbol}
            error={alreadyAdded ? 'Bu hisse zaten listenizde' : undefined}
            onSelect={(item) => {
              setSymbol(item.symbol);
              setSymbolName(item.name);
              setFormError('');
            }}
            onClear={() => {
              setSymbol('');
              setSymbolName('');
            }}
          />

          <div>
            <Label htmlFor="watch-notes">Not (İsteğe Bağlı)</Label>
            <Input
              id="watch-notes"
              value={notes}
              maxLength={500}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Neden takip ediyorsunuz?"
              className="mt-1.5"
            />
          </div>

          {formError && !alreadyAdded && (
            <p role="alert" className="text-sm text-danger">
              {formError}
            </p>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Vazgeç
            </Button>
            <Button type="submit" loading={addItem.isPending} disabled={alreadyAdded}>
              Ekle
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function NotesDialog({ item, onClose }: { item: WatchlistItem | null; onClose: () => void }) {
  const updateItem = useUpdateWatchlistItem();
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    setNotes(item?.notes ?? '');
    setFormError('');
  }, [item]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!item) return;

    try {
      await updateItem.mutateAsync({ id: item.id, data: { notes } });
      toast.success('Not kaydedildi');
      onClose();
    } catch (err) {
      setFormError(getApiErrorMessage(err));
    }
  };

  return (
    <Dialog open={item !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{item?.symbol} Notu</DialogTitle>
          <DialogDescription>
            Bu hisseyi neden takip ettiğinizi not edin; listede görünür.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <Label htmlFor="notes-field">Not</Label>
            <textarea
              id="notes-field"
              value={notes}
              maxLength={500}
              rows={4}
              onChange={(event) => setNotes(event.target.value)}
              className="mt-1.5 w-full resize-y rounded-lg border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground"
              placeholder="Örn. 250 TL altına inerse almayı düşünüyorum."
            />
            <p className="mt-1 text-right text-xs text-muted-foreground">{notes.length}/500</p>
          </div>

          {formError && (
            <p role="alert" className="text-sm text-danger">
              {formError}
            </p>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Vazgeç
            </Button>
            <Button type="submit" loading={updateItem.isPending}>
              Kaydet
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
