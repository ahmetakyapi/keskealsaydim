import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Bell,
  BellRing,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Newspaper,
  Trash2,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { PageHeader } from '@/components/ui/page-header';
import { ShimmerRow } from '@/components/ui/skeleton';
import { Segmented } from '@/components/ui/segmented';
import { SymbolMark } from '@/components/ui/symbol-mark';
import {
  useDeleteNotification,
  useMarkNotificationsRead,
  useNotifications,
} from '@/hooks/useQueries';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useNow } from '@/hooks/useNow';
import { getApiErrorMessage } from '@/lib/api-error';
import { groupByDay } from '@/lib/notifications';
import { cn, formatRelativeTime } from '@/lib/utils';
import type { AppNotification, NotificationType } from '@/types';

const TYPE_META: Record<NotificationType, { icon: typeof Bell; tone: string }> = {
  PRICE_ALERT: { icon: BellRing, tone: 'text-warning bg-warning/12' },
  PORTFOLIO_UPDATE: { icon: Wallet, tone: 'text-primary bg-primary/12' },
  COMPARISON_RESULT: {
    icon: TrendingUp,
    tone: 'text-secondary bg-secondary/12',
  },
  NEWS: { icon: Newspaper, tone: 'text-muted-foreground bg-muted' },
  SYSTEM: { icon: Bell, tone: 'text-muted-foreground bg-muted' },
};

/** Pulls the symbol out of a price-alert payload so the row can link to it. */
function symbolOf(notification: AppNotification): string | null {
  const symbol = notification.data?.symbol;
  return typeof symbol === 'string' && symbol.length > 0 ? symbol : null;
}

export default function NotificationsPage() {
  useDocumentTitle('Bildirimler');
  const navigate = useNavigate();
  const now = useNow(30_000);

  const [page, setPage] = useState(0);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [clearOpen, setClearOpen] = useState(false);

  const { data, isLoading, isError, error, refetch, isFetching } = useNotifications(
    page,
    unreadOnly
  );
  const markRead = useMarkNotificationsRead();
  const removeNotification = useDeleteNotification();

  const notifications = data?.content ?? [];
  const unreadCount = data?.unreadCount ?? 0;
  const totalPages = data?.totalPages ?? 0;

  const handleMarkAll = async () => {
    try {
      await markRead.mutateAsync(undefined);
      toast.success('Tüm bildirimler okundu olarak işaretlendi');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleClearAll = async () => {
    try {
      await removeNotification.mutateAsync(undefined);
      setClearOpen(false);
      setPage(0);
      toast.success('Bildirimler temizlendi');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleOpen = async (notification: AppNotification) => {
    if (!notification.isRead) {
      try {
        await markRead.mutateAsync(notification.id);
      } catch {
        // Reading is best-effort; navigation should still happen.
      }
    }
    const symbol = symbolOf(notification);
    if (symbol) navigate(`/stocks/${encodeURIComponent(symbol)}`);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageHeader
        title="Bildirimler"
        actions={
          <>
            <Button
              variant="outline"
              onClick={() => void handleMarkAll()}
              disabled={unreadCount === 0}
              loading={markRead.isPending}
            >
              <CheckCheck className="h-4 w-4" aria-hidden="true" />
              Hepsini Okundu Say
            </Button>
            <Button
              variant="ghost"
              onClick={() => setClearOpen(true)}
              disabled={notifications.length === 0}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Temizle
            </Button>
          </>
        }
      />

      <Segmented
        label="Bildirim filtresi"
        value={unreadOnly ? 'unread' : 'all'}
        options={[
          { value: 'all', label: 'Tümü' },
          {
            value: 'unread',
            label: unreadCount > 0 ? `Okunmamış ${unreadCount}` : 'Okunmamış',
          },
        ]}
        onChange={(value) => {
          setUnreadOnly(value === 'unread');
          setPage(0);
        }}
      />

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }, (_, index) => (
            <ShimmerRow key={`notification-skeleton-${index}`} />
          ))}
        </div>
      ) : isError ? (
        <Card>
          <ErrorState error={error} onRetry={() => void refetch()} retrying={isFetching} />
        </Card>
      ) : notifications.length === 0 ? (
        <Card>
          <EmptyState
            icon={Bell}
            title={unreadOnly ? 'Okunmamış bildirim yok' : 'Henüz bildirim yok'}
            description={
              unreadOnly
                ? 'Tüm bildirimlerinizi okumuşsunuz.'
                : 'Bir hisse için fiyat alarmı kurduğunuzda, hedef fiyata ulaşıldığında burada bildirim görürsünüz.'
            }
            actionLabel={unreadOnly ? undefined : 'Fiyat Alarmı Kur'}
            onAction={unreadOnly ? undefined : () => navigate('/alerts')}
          />
        </Card>
      ) : (
        groupByDay(notifications, now).map((group) => (
          <section key={group.label}>
            <h2 className="mb-2 text-sm font-medium text-muted-foreground">{group.label}</h2>
            <Card className="overflow-hidden">
              <ul className="divide-y divide-border/70">
                {group.items.map((notification) => (
                  <NotificationRow
                    key={notification.id}
                    notification={notification}
                    now={now}
                    onOpen={() => void handleOpen(notification)}
                    onRead={() => markRead.mutate(notification.id)}
                    onDelete={() => removeNotification.mutate(notification.id)}
                  />
                ))}
              </ul>
            </Card>
          </section>
        ))
      )}

      {totalPages > 1 && (
        <nav className="flex items-center justify-between" aria-label="Bildirim sayfaları">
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

      <ConfirmDialog
        open={clearOpen}
        onOpenChange={setClearOpen}
        title="Tüm bildirimler silinsin mi?"
        description="Bu işlem geri alınamaz. Okunmuş ve okunmamış tüm bildirimleriniz kalıcı olarak silinir."
        confirmLabel="Tümünü Sil"
        destructive
        loading={removeNotification.isPending}
        onConfirm={handleClearAll}
      />
    </div>
  );
}

function NotificationRow({
  notification,
  now,
  onOpen,
  onRead,
  onDelete,
}: {
  notification: AppNotification;
  now: Date;
  onOpen: () => void;
  onRead: () => void;
  onDelete: () => void;
}) {
  const meta = TYPE_META[notification.type] ?? TYPE_META.SYSTEM;
  const Icon = meta.icon;
  const symbol = symbolOf(notification);

  const body = (
    <>
      {symbol ? (
        <SymbolMark symbol={symbol} />
      ) : (
        <span
          className={cn(
            'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
            meta.tone
          )}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <span
            className={cn(
              'truncate text-sm',
              notification.isRead ? 'font-medium' : 'font-semibold'
            )}
          >
            {notification.title}
          </span>
          {!notification.isRead && (
            <span
              className="h-2 w-2 shrink-0 rounded-full bg-primary"
              role="img"
              aria-label="Okunmadı"
            />
          )}
        </span>
        <span className="mt-0.5 block text-sm text-muted-foreground">{notification.message}</span>
        <time
          dateTime={notification.createdAt}
          className="mt-1 block text-xs text-muted-foreground"
        >
          {formatRelativeTime(notification.createdAt, now)}
        </time>
      </span>
    </>
  );

  return (
    <li
      className={cn(
        'flex items-start gap-1 px-3 py-2 sm:px-4',
        !notification.isRead && 'bg-primary/[0.04]'
      )}
    >
      {symbol ? (
        <button
          type="button"
          onClick={onOpen}
          className="flex min-w-0 flex-1 items-start gap-3 rounded-xl p-2 text-left transition-colors hover:bg-accent/60 active:bg-accent"
        >
          {body}
        </button>
      ) : (
        <div className="flex min-w-0 flex-1 items-start gap-3 p-2">{body}</div>
      )}
      <div className="flex shrink-0 items-center pt-1.5">
        {!notification.isRead && (
          <Button variant="ghost" size="icon-sm" aria-label="Okundu işaretle" onClick={onRead}>
            <CheckCheck className="h-4 w-4" />
          </Button>
        )}
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={`${notification.title} bildirimini sil`}
          onClick={onDelete}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </li>
  );
}
