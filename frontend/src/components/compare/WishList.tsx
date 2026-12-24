import { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Share2,
  MoreHorizontal,
  Pencil,
  Star,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { Weave } from '@/components/scene/Weave';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ErrorState } from '@/components/ui/error-state';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Segmented } from '@/components/ui/segmented';
import { ShimmerBlock, ShimmerLine } from '@/components/ui/skeleton';
import {
  useCompareHistory,
  useDeleteScenario,
  useShowcase,
  useUpdateScenario,
} from '@/hooks/useQueries';
import { getApiErrorMessage } from '@/lib/api-error';
import { sameMoney } from '@/lib/compare';
import { assetName, spokenName } from '@/lib/symbols';
import { cn, formatLongDate } from '@/lib/utils';
import { pickDays, ratioOf, rightOf100 } from '@/lib/windows';
import { amountWords, gapWords, rightWords } from '@/lib/wish';
import type { SavedScenario, ShowcasePair } from '@/types';

export const PAGE = 10;

/** "GARAN yerine altın", or the name someone gave it. */
export function wishTitle(item: {
  title?: string | null;
  symbolA: string;
  symbolB: string;
}): string {
  // Saved before names existed: the title is the two tickers.
  const plain = `${item.symbolA} yerine ${item.symbolB}`;
  return item.title && item.title !== plain
    ? item.title
    : `${assetName(item.symbolA)} yerine ${spokenName(item.symbolB)}`;
}

export const shareUrlOf = (token: string) => `${window.location.origin}/s/${token}`;

/** Saved wishes, each with the pattern of its own days. */
export function WishList({
  onOpen,
  onPick,
  onShare,
}: {
  onOpen: (scenario: SavedScenario) => void;
  onShare: (scenario: SavedScenario) => void;
  onPick: (pair: ShowcasePair) => void;
}) {
  const [page, setPage] = useState(0);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [deleting, setDeleting] = useState<SavedScenario | null>(null);
  const [renaming, setRenaming] = useState<SavedScenario | null>(null);

  const { data, isLoading, isError, error, refetch, isFetching } = useCompareHistory(
    page,
    PAGE,
    favoritesOnly
  );
  // Deleting the last row of a page, or the last favourite, must not leave
  // someone in front of an empty list.
  const [total, favorites] = [data?.totalPages, data?.favoriteCount];
  useEffect(() => {
    if (total !== undefined && page > 0 && page >= total) setPage(Math.max(0, total - 1));
  }, [page, total]);
  useEffect(() => {
    if (favoritesOnly && favorites === 0) {
      setFavoritesOnly(false);
      setPage(0);
    }
  }, [favorites, favoritesOnly]);

  const update = useUpdateScenario();
  const remove = useDeleteScenario();

  const wishes = data?.content ?? [];
  const pages = data?.totalPages ?? 0;
  if (!isLoading && !isError && data?.totalScenarios === 0)
    return <ExampleWishes onPick={onPick} />;

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await remove.mutateAsync(deleting.id);
      toast.success('Keşke silindi');
      setDeleting(null);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <section id="gecmis" aria-labelledby="keskelerim" className="scroll-mt-24 pt-4">
      <div className="mb-2 flex min-h-11 items-center justify-between gap-4">
        <h2 id="keskelerim" className="display text-2xl">
          Keşkelerim
        </h2>
        {(favoritesOnly || (data?.favoriteCount ?? 0) > 0) && (
          <Segmented
            label="Hangi keşkeler"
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
        )}
      </div>

      {isLoading ? (
        <ul className="divide-y divide-border">
          {Array.from({ length: 3 }, (_, index) => (
            <li key={index} className="flex h-[5.25rem] items-center gap-4">
              <ShimmerBlock className="h-10 w-20 rounded-lg" />
              <span className="flex-1 space-y-2">
                <ShimmerLine width="9rem" />
                <ShimmerLine width="14rem" />
              </span>
            </li>
          ))}
        </ul>
      ) : isError ? (
        <ErrorState error={error} onRetry={() => void refetch()} retrying={isFetching} compact />
      ) : (
        <ul className="divide-y divide-border">
          {wishes.map((wish) => (
            <li key={wish.id} className="flex items-center gap-1">
              <SavedRow wish={wish} onOpen={() => onOpen(wish)} />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`${wishTitle(wish)} için seçenekler`}
                    className="-mr-2 shrink-0 text-muted-foreground"
                  >
                    <MoreHorizontal className="h-5 w-5" aria-hidden="true" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    onSelect={() =>
                      update.mutate({ id: wish.id, data: { isFavorite: !wish.isFavorite } })
                    }
                  >
                    <Star
                      className={cn('h-4 w-4', wish.isFavorite && 'fill-current')}
                      aria-hidden="true"
                    />
                    {wish.isFavorite ? 'Favorilerden Çıkar' : 'Favorilere Ekle'}
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => setRenaming(wish)}>
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                    Adını Değiştir
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => onShare(wish)}>
                    <Share2 className="h-4 w-4" aria-hidden="true" />
                    Paylaş
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem destructive onSelect={() => setDeleting(wish)}>
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    Sil
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </li>
          ))}
        </ul>
      )}

      {pages > 1 && (
        <nav
          className="mt-3 flex items-center justify-end gap-1 text-sm text-muted-foreground"
          aria-label="Keşke sayfaları"
        >
          <span className="mr-2" data-numeric="">
            {page + 1} / {pages}
          </span>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Önceki sayfa"
            disabled={page === 0}
            onClick={() => setPage(page - 1)}
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Sonraki sayfa"
            disabled={page >= pages - 1}
            onClick={() => setPage(page + 1)}
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </Button>
        </nav>
      )}

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Bu Keşke Silinsin mi?"
        description={
          deleting
            ? `“${wishTitle(deleting)}” kalıcı olarak silinir, paylaştığınız bağlantı da artık açılmaz.`
            : ''
        }
        confirmLabel="Sil"
        destructive
        loading={remove.isPending}
        onConfirm={confirmDelete}
      />
      <RenameDialog
        wish={renaming}
        saving={update.isPending}
        onClose={() => setRenaming(null)}
        onSave={async (title) => {
          if (!renaming) return;
          try {
            await update.mutateAsync({ id: renaming.id, data: { title } });
            setRenaming(null);
          } catch (err) {
            toast.error(getApiErrorMessage(err));
          }
        }}
      />
    </section>
  );
}

/** Nothing saved yet: the same rows, filled with well-known pairs to open. */
function ExampleWishes({ onPick }: { onPick: (pair: ShowcasePair) => void }) {
  const { data } = useShowcase();
  if (!data) return null;
  return (
    <section id="gecmis" aria-labelledby="ornekler" className="scroll-mt-24 pt-4">
      <h2 id="ornekler" className="display text-2xl">
        Örnek Keşkeler
      </h2>
      <p className="mb-2 mt-1.5 text-sm text-muted-foreground">
        Kaydettikleriniz bunların yerini alır.
      </p>
      <ul className="divide-y divide-border">
        {data.pairs.map((pair) => (
          <li key={`${pair.symbolA}-${pair.symbolB}`}>
            <WishRow
              title={wishTitle(pair)}
              note={`${pair.years} yıl önce, ${amountWords(data.amount, 'MONEY')}`}
              a={pair.valuesA}
              b={pair.valuesB}
              onOpen={() => onPick(pair)}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

interface WishRowProps {
  title: string;
  note: string;
  a: number[];
  b: number[];
  starred?: boolean;
  onOpen: () => void;
}

function WishRow({ title, note, a, b, starred = false, onOpen }: WishRowProps) {
  const { ratio, right } = useMemo(() => {
    const all = ratioOf(a, b);
    return { ratio: pickDays(all.length, 26).map((day) => all[day]), right: rightOf100(all) };
  }, [a, b]);
  const [endA, endB] = [a[a.length - 1] ?? 0, b[b.length - 1] ?? 0];

  return (
    <button
      type="button"
      onClick={onOpen}
      className="group flex w-full min-w-0 flex-1 items-center gap-4 py-4 text-left sm:gap-7"
    >
      <Weave
        ratio={ratio}
        className="h-9 w-[4.5rem] shrink-0 transition-transform duration-300 group-hover:scale-105 sm:h-12 sm:w-24"
      />
      <span className="grid min-w-0 flex-1 items-center gap-x-8 sm:grid-cols-[minmax(0,1fr)_auto] lg:grid-cols-[minmax(0,1fr)_auto_6.5rem]">
        <span className="min-w-0">
          <span className="flex items-center gap-1.5 font-semibold">
            <span className="truncate">{title}</span>
            {starred && <Star className="h-3.5 w-3.5 shrink-0 fill-current" aria-label="Favori" />}
          </span>
          <span className="mt-0.5 line-clamp-1 text-sm text-muted-foreground max-sm:hidden">
            {note}
          </span>
        </span>
        <span
          className="text-sm font-medium sm:text-right sm:text-base sm:font-semibold"
          data-numeric=""
        >
          {gapWords(endA, endB)}
        </span>
        <span className="hidden text-right text-sm text-muted-foreground lg:block" data-numeric="">
          {rightWords(right, endA, endB)}
        </span>
        <span className="mt-0.5 text-xs text-muted-foreground sm:hidden">{note}</span>
      </span>
    </button>
  );
}

/** A saved wish as a row; its series is split once, not on every render. */
function SavedRow({ wish, onOpen }: { wish: SavedScenario; onOpen: () => void }) {
  const { series } = useMemo(() => sameMoney(wish), [wish]).result;
  const [a, b] = useMemo(
    () => [series.map((point) => point.valueA), series.map((point) => point.valueB)],
    [series]
  );
  const until = wish.endDate ?? wish.createdAt;
  return (
    <WishRow
      title={wishTitle(wish)}
      note={`${formatLongDate(wish.startDate)} ile ${formatLongDate(until)} arası, ${amountWords(
        wish.amount,
        wish.amountType
      )}`}
      a={a}
      b={b}
      starred={wish.isFavorite}
      onOpen={onOpen}
    />
  );
}

function RenameDialog({
  wish,
  saving,
  onClose,
  onSave,
}: {
  wish: SavedScenario | null;
  saving: boolean;
  onClose: () => void;
  onSave: (title: string) => void | Promise<void>;
}) {
  const [title, setTitle] = useState('');
  useEffect(() => {
    if (wish) setTitle(wishTitle(wish));
  }, [wish]);

  return (
    <Dialog open={wish !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md" aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>Keşkenizin Adı</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void onSave(title.trim());
          }}
        >
          <Label htmlFor="wish-title">Ad</Label>
          <Input
            id="wish-title"
            value={title}
            maxLength={255}
            onChange={(event) => setTitle(event.target.value)}
            className="mt-1.5"
          />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Vazgeç
            </Button>
            <Button type="submit" loading={saving} disabled={!title.trim()}>
              Kaydet
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
