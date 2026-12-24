import { SymbolRow } from '@/components/ui/symbol-row';
import { Money, UnavailableValue } from '@/components/ui/value';
import { distanceToTarget } from '@/lib/alerts';
import { formatPercentValue } from '@/lib/utils';
import type { PriceAlert } from '@/types';

/** A waiting alert in one line: the condition, today's price, the way left. */
export function AlertRow({ alert }: { alert: PriceAlert }) {
  const currency = alert.currency ?? 'TRY';
  const distance = distanceToTarget(alert.currentPrice, alert.targetPrice, alert.direction);
  return (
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
  );
}
