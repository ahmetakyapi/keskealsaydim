import type { ReactNode } from 'react';
import { Info } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { legPrice } from '@/lib/compare';
import { assetName } from '@/lib/symbols';
import { cn, formatCurrency, formatNumber, formatPercentValue, formatQuantity } from '@/lib/utils';
import type { Comparison } from '@/types';

/** Every figure of a comparison, side by side, for whoever wants to check it. */
export function AllNumbers({ answer }: { answer: Comparison }) {
  const { symbolA: a, symbolB: b, metrics } = answer.result;
  const rows: Array<{ label: string; hint?: string; a: ReactNode; b: ReactNode }> = [
    {
      label: 'Alış Fiyatı',
      a: legPrice(a.startPrice, a.startRate, a.currency),
      b: legPrice(b.startPrice, b.startRate, b.currency),
    },
    {
      label: 'Son Fiyat',
      a: legPrice(a.endPrice, a.endRate, a.currency),
      b: legPrice(b.endPrice, b.endRate, b.currency),
    },
    { label: 'Adet', a: formatQuantity(a.quantity), b: formatQuantity(b.quantity) },
    { label: 'En Yüksek Değer', a: formatCurrency(a.bestValue), b: formatCurrency(b.bestValue) },
    { label: 'En Düşük Değer', a: formatCurrency(a.worstValue), b: formatCurrency(b.worstValue) },
    {
      label: 'En Sert Düşüş',
      hint: 'Dönem içinde bir zirveden sonraki dibe kadar yaşanan en büyük kayıp.',
      a: formatPercentValue(a.maxDrawdown),
      b: formatPercentValue(b.maxDrawdown),
    },
    {
      label: 'Yıllık Oynaklık',
      hint: 'Fiyatın bir yılda ne kadar dalgalandığı. Yüksek değer, daha sert iniş çıkış demektir.',
      a: formatPercentValue(metrics.symbolAVolatility),
      b: formatPercentValue(metrics.symbolBVolatility),
    },
  ];

  return (
    <div className="px-4 pb-6 sm:px-8 sm:pb-8 xl:grid xl:grid-cols-[42rem_1fr] xl:gap-16">
      <table className="w-full text-xs sm:text-sm">
        <thead>
          <tr className="border-b border-border text-left">
            <td className="py-3" />
            {[
              { symbol: answer.symbolA, tone: 'bg-line-a' },
              { symbol: answer.symbolB, tone: 'bg-line-b' },
            ].map((item) => (
              <th
                key={item.symbol}
                scope="col"
                className="py-3 pl-2 text-right font-semibold sm:w-[30%] sm:pl-3"
              >
                <span className="inline-flex items-center gap-2">
                  <span className={cn('h-2 w-2 rounded-full', item.tone)} aria-hidden="true" />
                  {assetName(item.symbol)}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} className="border-b border-border/60">
              <th scope="row" className="py-3 text-left font-normal text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  {row.label}
                  {row.hint && <Hint label={row.label}>{row.hint}</Hint>}
                </span>
              </th>
              {(['a', 'b'] as const).map((side) => (
                <td
                  key={side}
                  className="whitespace-nowrap py-3 pl-2 text-right font-medium sm:pl-3"
                  data-numeric=""
                >
                  {row[side]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-5 max-w-[60ch] space-y-3 text-sm">
        <p>{correlationText(metrics.correlation)}</p>
        <p>
          {formatNumber(metrics.tradingDays, 0)} işlem gününün kapanışıyla hesaplandı, yabancı
          fiyatlar her günün kuruyla liraya çevrildi.
        </p>
        <p className="text-muted-foreground">Geçmişi ölçer, geleceği söylemez.</p>
      </div>
    </div>
  );
}

function correlationText(value: number): string {
  if (value > 0.7) return 'İkisi neredeyse hep birlikte hareket etti.';
  if (value > 0.3) return 'İkisi kısmen birlikte hareket etti.';
  if (value > -0.3) return 'İkisi birbirinden büyük ölçüde bağımsız hareket etti.';
  return 'İkisi çoğunlukla ters yönde hareket etti.';
}

function Hint({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={`${label} nedir?`}
          className="relative text-muted-foreground transition-colors after:absolute after:-inset-3 hover:text-foreground"
        >
          <Info className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </TooltipTrigger>
      <TooltipContent>{children}</TooltipContent>
    </Tooltip>
  );
}
