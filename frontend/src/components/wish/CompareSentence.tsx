import { ArrowLeftRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Segmented } from '@/components/ui/segmented';
import { SentenceSlot, SymbolPicker } from '@/components/wish/SentenceSlot';
import { spokenName } from '@/lib/symbols';
import { TODAY_ISO } from '@/lib/utils';
import {
  amountWords,
  parseAmount,
  periodOf,
  periodStart,
  periodWords,
  PERIODS,
  sellWords,
} from '@/lib/wish';
import type { AmountType } from '@/types';
import { FIRST_DAY, type Missing, type Question } from '@/lib/ask';

/** The question while it is being changed; the amount is what was typed. */
export interface CompareDraft extends Omit<Question, 'amount'> {
  amount: string;
}

interface CompareSentenceProps {
  draft: CompareDraft;
  /** What keeps the question from being asked, if anything does. */
  missing: Missing | null;
  /** What one of the first share cost on the buying day, in lira. */
  price?: number;
  onChange: (next: Partial<CompareDraft>) => void;
  /** A picker was closed; the question may have changed. */
  onDone: () => void;
  onSwap: () => void;
}

/** "Keşke 1 yıl önce ₺10.000 ile THYAO yerine ASELS alsaydım." Every word opens. */
export function CompareSentence({
  draft,
  missing,
  price,
  onChange,
  onDone,
  onSwap,
}: CompareSentenceProps) {
  const period = periodOf(draft.startDate);
  const money = draft.amountType === 'MONEY';
  const wrong = {
    period: 'Alış günü satıştan önce olmalı, en erken 1990.',
    amount: money ? 'Tutarı 10.000 gibi yazın.' : 'Adedi 25 gibi yazın.',
    same: 'İki farklı isim seçin.',
    a: undefined,
    b: undefined,
  };
  /** The same money in the other unit: ₺10.000 is not 10.000 shares. */
  const carried = (to: AmountType) => {
    const amount = parseAmount(draft.amount);
    if (!price || !(amount > 0) || to === draft.amountType) return draft.amount;
    return String(Math.max(1, Math.round(to === 'QUANTITY' ? amount / price : amount * price)));
  };
  const errorOf = (part: Missing) => (missing === part ? wrong[part] : undefined);

  const days = (close: () => void) => (
    <div className="space-y-4">
      <Segmented
        label="Hazır dönemler"
        fill
        value={draft.endDate === TODAY_ISO() ? period : null}
        options={PERIODS.map((months) => ({
          value: months,
          label: months < 12 ? `${months} Ay` : `${months / 12} Yıl`,
        }))}
        onChange={(months) => {
          onChange({ startDate: periodStart(months), endDate: TODAY_ISO() });
          close();
        }}
      />
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="compare-start">Alış Günü</Label>
          <Input
            id="compare-start"
            type="date"
            min={FIRST_DAY}
            max={draft.endDate}
            value={draft.startDate}
            onChange={(event) => onChange({ startDate: event.target.value })}
            error={errorOf('period')}
            className="mt-1.5"
          />
        </div>
        <div>
          <Label htmlFor="compare-end">Satış Günü</Label>
          <Input
            id="compare-end"
            type="date"
            min={draft.startDate}
            max={TODAY_ISO()}
            value={draft.endDate}
            onChange={(event) => onChange({ endDate: event.target.value })}
            className="mt-1.5"
          />
        </div>
      </div>
    </div>
  );
  const sold = sellWords(draft.endDate);

  return (
    <div>
      <p className="wish-scene">
        Keşke{' '}
        <SentenceSlot
          id="wish-period"
          label={sold ? 'Alış Günü' : 'Dönem'}
          error={errorOf('period')}
          onClose={onDone}
          content={days}
        >
          {periodWords(draft.startDate, draft.endDate)}
        </SentenceSlot>{' '}
        <SentenceSlot
          label="Tutar"
          error={errorOf('amount')}
          onClose={onDone}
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
                value={draft.amountType}
                options={[
                  { value: 'MONEY', label: 'Tutar' },
                  { value: 'QUANTITY', label: 'Adet' },
                ]}
                onChange={(amountType) => onChange({ amountType, amount: carried(amountType) })}
              />
              <div>
                <Label htmlFor="compare-amount">{money ? 'Tutar' : 'Adet'}</Label>
                <Input
                  id="compare-amount"
                  inputMode="decimal"
                  value={draft.amount}
                  onChange={(event) => onChange({ amount: event.target.value })}
                  error={errorOf('amount')}
                  trailing={
                    <span className="pr-1 text-sm text-muted-foreground">
                      {money ? '₺' : 'adet'}
                    </span>
                  }
                  className="mt-1.5"
                />
              </div>
              <Button type="submit" className="w-full">
                Uygula
              </Button>
            </form>
          )}
        >
          {amountWords(parseAmount(draft.amount), draft.amountType)}
        </SentenceSlot>{' '}
        {money && 'ile '}
        <SentenceSlot
          id="wish-a"
          label="Aldığınız"
          tone="a"
          onClose={onDone}
          content={(close) => (
            <SymbolPicker
              label="Ne Aldınız?"
              value={draft.symbolA}
              exclude={draft.symbolB}
              onPick={(symbolA) => {
                onChange({ symbolA });
                close();
              }}
            />
          )}
        >
          {draft.symbolA ? spokenName(draft.symbolA) : 'aldığım hisse'}
        </SentenceSlot>{' '}
        <span className="whitespace-nowrap">
          yerine
          <button
            type="button"
            onClick={onSwap}
            disabled={!draft.symbolA && !draft.symbolB}
            aria-label="İkisinin yerini değiştir"
            title="Yer Değiştir"
            className="relative mx-1.5 inline-flex h-6 w-6 items-center justify-center rounded-full align-[-0.08em] text-muted-foreground transition-[color,transform] duration-300 after:absolute after:-inset-2.5 hover:text-foreground active:rotate-180 disabled:opacity-40"
          >
            <ArrowLeftRight className="h-4 w-4" strokeWidth={2.25} aria-hidden="true" />
          </button>
        </span>
        <SentenceSlot
          id="wish-b"
          label="Keşke dediğiniz"
          tone="b"
          error={errorOf('same')}
          onClose={onDone}
          content={(close) => (
            <SymbolPicker
              label="Ne Alsaydınız?"
              value={draft.symbolB}
              exclude={draft.symbolA}
              wished
              onPick={(symbolB) => {
                onChange({ symbolB });
                close();
              }}
            />
          )}
        >
          {draft.symbolB ? spokenName(draft.symbolB) : 'hangisini'}
        </SentenceSlot>{' '}
        {sold ? (
          <>
            alıp{' '}
            <SentenceSlot label="Satış Günü" onClose={onDone} content={days}>
              {sold}
            </SentenceSlot>{' '}
            satsaydım.
          </>
        ) : (
          'alsaydım.'
        )}
      </p>
      {missing && wrong[missing] && (
        <p role="alert" className="mt-2 text-sm font-medium text-danger">
          {wrong[missing]}
        </p>
      )}
    </div>
  );
}
