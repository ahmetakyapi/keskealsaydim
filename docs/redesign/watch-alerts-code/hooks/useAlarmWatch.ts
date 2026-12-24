import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { queryKeys, useAlerts } from '@/hooks/useQueries';
import { formatPrice } from '@/lib/format';
import { displaySymbol } from '@/lib/symbols';
import type { PriceAlert } from '@/types';

/** "GARAN ₺140,00 üstüne çıktı." */
export function ringText(alert: PriceAlert): string {
  const price = formatPrice(alert.targetPrice, alert.currency ?? 'TRY');
  const how = alert.direction === 'ABOVE' ? 'üstüne çıktı' : 'altına indi';
  return `${displaySymbol(alert.symbol)} ${price} ${how}.`;
}

// Outside React: the shell can remount and must not ring for the same answer.
let heard = 0;

/**
 * Asking for the alarms is what checks them, so somebody has to ask on every
 * screen. Mounted once, in the app shell.
 */
export function useAlarmWatch(onRing?: () => void) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { data, dataUpdatedAt } = useAlerts({ watch: true });

  useEffect(() => {
    if (!data || dataUpdatedAt <= heard) return;
    heard = dataUpdatedAt;
    // How many rang in this very check, not how many ever did.
    if (data.triggeredCount === 0) return;

    void queryClient.invalidateQueries({ queryKey: queryKeys.notificationsRoot });
    void queryClient.invalidateQueries({ queryKey: queryKeys.userProfile });
    onRing?.();
    if (pathname === '/notifications') return;

    const rung = data.content
      .filter((alert) => alert.status === 'TRIGGERED')
      .sort((one, two) => (two.triggeredAt ?? '').localeCompare(one.triggeredAt ?? ''))
      .slice(0, data.triggeredCount);
    toast(rung.length === 1 ? ringText(rung[0]) : `${data.triggeredCount} alarmınız çaldı.`, {
      action: { label: 'Göster', onClick: () => navigate('/notifications') },
    });
  }, [data, dataUpdatedAt, navigate, onRing, pathname, queryClient]);
}
