import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Bookmark, Share2 } from 'lucide-react';
import { toast } from 'sonner';
import { AllDays } from '@/components/compare/AllDays';
import { CompareScene } from '@/components/compare/CompareScene';
import { ShareDialog } from '@/components/compare/ShareDialog';
import { PAGE, shareUrlOf, WishList } from '@/components/compare/WishList';
import { Button } from '@/components/ui/button';
import { CompareSentence, type CompareDraft } from '@/components/wish/CompareSentence';
import { comparisonKey, useCompare, useCompareHistory, useComparison } from '@/hooks/useQueries';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { getApiErrorMessage } from '@/lib/api-error';
import {
  answersTo,
  faultIn,
  FIRST_AMOUNT,
  keepAsked,
  lastAsked,
  missingIn,
  questionOf,
  readQuestion,
  writeQuestion,
  type Question,
} from '@/lib/ask';
import { sameMoney, swapSides } from '@/lib/compare';
import { assetName, spokenName } from '@/lib/symbols';
import { TODAY_ISO } from '@/lib/utils';
import { parseAmount, pastPeriodWords, periodStart, periodWords, sellWords } from '@/lib/wish';
import type { CompareResponse, SavedScenario } from '@/types';

/** What the page opens on when nobody asked anything yet. */
const EXAMPLE = { a: 'THYAO', b: 'ASELS' };
/** Against these a share named on its own is measured. */
const GOLD = 'GC=F';
const INDEX = 'XU100.IS';

/**
 * The question to open on: the one in the address, the last one asked, or an
 * example. A link that names only one side is answered too, never left open.
 */
function arrival(params: URLSearchParams): Question {
  const asked = readQuestion(params);
  if (!asked.symbolA && !asked.symbolB)
    return lastAsked() ?? { ...asked, symbolA: EXAMPLE.a, symbolB: EXAMPLE.b };
  return {
    ...asked,
    symbolA: asked.symbolA || INDEX,
    symbolB: asked.symbolB || (asked.symbolA === GOLD ? INDEX : GOLD),
  };
}

const draftOf = (question: Question): CompareDraft => ({
  ...question,
  amount: String(question.amount).replace('.', ','),
});

const questionIn = (draft: CompareDraft): Question => ({
  ...draft,
  amount: parseAmount(draft.amount),
});

/** A stored wish in the shape the endpoint answers with. */
const answerOf = (wish: SavedScenario): CompareResponse => ({
  ...wish,
  endDate: wish.endDate ?? wish.createdAt,
  title: wish.title ?? undefined,
  shareToken: wish.shareToken ?? undefined,
  scenarioId: wish.id,
});

export default function ComparePage() {
  useDocumentTitle('Karşılaştır');
  const client = useQueryClient();
  const [params, setParams] = useSearchParams();
  const [question, setQuestion] = useState(() => arrival(params));
  const [draft, setDraft] = useState(() => draftOf(question));
  const { data, error, isPlaceholderData, isFetching, refetch } = useComparison(question);
  const save = useCompare();

  // A failed question leaves the last good answer standing, dimmed.
  const lastGood = useRef(data);
  if (data) lastGood.current = data;
  const answer = data ?? lastGood.current ?? null;
  const settled = data !== undefined && !isPlaceholderData;

  /** Asks: the address bar is the question, and the answer is keyed by it. */
  const ask = (next: Question) => {
    setQuestion(next);
    setDraft(draftOf(next));
    setParams(writeQuestion(next), { replace: true });
  };
  useEffect(() => {
    if (settled) keepAsked(question);
  }, [question, settled]);

  // Another link to this page while it is open: "Karşılaştır" on a share.
  const address = params.toString();
  const known = useRef(address);
  useEffect(() => {
    if (known.current === address) return;
    known.current = address;
    const next = arrival(new URLSearchParams(address));
    setQuestion((now) => (JSON.stringify(now) === JSON.stringify(next) ? now : next));
    setDraft(draftOf(next));
  }, [address]);

  // A picker changes its word and closes in one breath, before the next render.
  const words = useRef(draft);
  words.current = draft;
  const change = (next: Partial<CompareDraft>) => {
    words.current = { ...words.current, ...next };
    setDraft(words.current);
  };
  const done = () => {
    const next = questionIn(words.current);
    if (missingIn(next) === null && JSON.stringify(next) !== JSON.stringify(question)) ask(next);
  };

  const swap = () => {
    const other = { ...question, symbolA: question.symbolB, symbolB: question.symbolA };
    // The other way round is the same two histories: answered on the spot.
    const raw = client.getQueryData<CompareResponse>(comparisonKey(question));
    if (raw)
      client.setQueryData(comparisonKey(other), swapSides(raw), {
        updatedAt: client.getQueryState(comparisonKey(question))?.dataUpdatedAt,
      });
    ask(other);
  };

  const top = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  const open = (wish: SavedScenario) => {
    const next = questionOf(wish, wish.createdAt);
    // Its stored land shows at once and walks on to today behind it.
    client.setQueryData(comparisonKey(next), answerOf(wish), { updatedAt: 0 });
    setOpened(wish);
    ask(next);
    top();
  };

  // The list below knows what is stored; the answer on screen only knows prices.
  const { data: rows } = useCompareHistory(0, PAGE, false);
  const [opened, setOpened] = useState<SavedScenario | null>(null);
  const kept =
    rows?.content.find((wish) => answersTo(question, wish)) ??
    (opened && answersTo(question, opened) ? opened : null);
  const toList = () =>
    document.getElementById('gecmis')?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  /** Saves the wish on screen once, however often it is asked for. */
  const saving = useRef<Promise<string | null> | null>(null);
  const keep = (): Promise<string | null> => {
    if (kept?.shareToken) return Promise.resolve(shareUrlOf(kept.shareToken));
    saving.current ??= save
      .mutateAsync({ ...question, saveScenario: true })
      .then(({ shareToken }) => (shareToken ? shareUrlOf(shareToken) : null))
      .catch((reason) => {
        toast.error(getApiErrorMessage(reason), {
          action: { label: 'Keşkelerim', onClick: toList },
        });
        return null;
      })
      .finally(() => {
        saving.current = null;
      });
    return saving.current;
  };

  /** What is being shared: the wish on screen, or one from the list. */
  const [sharing, setSharing] = useState<SavedScenario | 'screen' | null>(null);
  const shared = sharing === 'screen' ? (settled ? data : null) : sharing && sameMoney(sharing);
  const sharedQuestion =
    sharing && sharing !== 'screen' ? questionOf(sharing, sharing.createdAt) : question;
  const sharedToken = sharing === 'screen' ? kept?.shareToken : sharing?.shareToken;

  const message = error && !isFetching ? getApiErrorMessage(error) : null;
  const fault = message && faultIn(message, question);
  const same = missingIn(questionIn(draft)) === 'same';
  /** Opens the word a message is about. */
  const openWord = (word: 'a' | 'b' | 'period') => document.getElementById(`wish-${word}`)?.click();

  const wantsList = params.get('tab') === 'gecmis' || window.location.hash === '#gecmis';
  useEffect(() => {
    if (wantsList) document.getElementById('gecmis')?.scrollIntoView({ block: 'start' });
  }, [wantsList]);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="sr-only">Karşılaştır</h1>

      <CompareScene
        sentence={
          <CompareSentence
            draft={draft}
            missing={missingIn(questionIn(draft))}
            price={settled ? data.result.symbolA.startPrice : undefined}
            onChange={change}
            onDone={done}
            onSwap={swap}
          />
        }
        answer={answer}
        pending={isPlaceholderData || (isFetching && !data)}
        failed={
          message ? (
            <>
              <p>
                {fault === 'period'
                  ? 'Bu dönemde ikisinin ortak işlem günü yok.'
                  : fault
                    ? `${spokenName(fault === 'a' ? question.symbolA : question.symbolB)} için bu dönemde fiyat bulamadık.`
                    : message}
              </p>
              <div className="flex flex-wrap gap-2">
                {fault && (
                  <Button variant="outline" onClick={() => openWord(fault)}>
                    {fault === 'period' ? 'Dönemi Değiştir' : 'Başka Hisse Seçin'}
                  </Button>
                )}
                {fault !== 'period' && (
                  <Button variant={fault ? 'ghost' : 'outline'} onClick={() => void refetch()}>
                    Tekrar Dene
                  </Button>
                )}
              </div>
            </>
          ) : same ? (
            <p>Aynı şeyi alsaydınız hiçbir şey değişmezdi.</p>
          ) : null
        }
        actions={
          answer &&
          !message &&
          !same && (
            <>
              <Button
                onClick={() => setSharing('screen')}
                disabled={!settled}
                className="disabled:opacity-100 xl:order-2"
              >
                <Share2 className="h-4 w-4" aria-hidden="true" />
                Paylaş
              </Button>
              <Button
                variant="ghost"
                loading={save.isPending && !sharing}
                disabled={!settled}
                onClick={() => (kept ? toList() : void keep())}
                className="disabled:opacity-100"
              >
                {!(save.isPending && !sharing) && (
                  <Bookmark
                    className={kept ? 'h-4 w-4 fill-current' : 'h-4 w-4'}
                    aria-hidden="true"
                  />
                )}
                <span className="grid text-left">
                  <span className={kept ? 'invisible [grid-area:1/1]' : '[grid-area:1/1]'}>
                    Kaydet
                  </span>
                  <span className={kept ? '[grid-area:1/1]' : 'invisible [grid-area:1/1]'}>
                    Kaydedildi
                  </span>
                </span>
              </Button>
            </>
          )
        }
      />

      {answer && !message && !same && answer.result.series.length >= 10 && (
        <AllDays
          series={answer.result.series}
          nameA={assetName(answer.symbolA)}
          nameB={assetName(answer.symbolB)}
          amount={answer.result.symbolA.startValue}
          onPick={(startDate, endDate) => {
            ask({ ...question, startDate, endDate });
            top();
          }}
        />
      )}

      <WishList
        onOpen={open}
        onShare={setSharing}
        onPick={(pair) => {
          ask({
            symbolA: pair.symbolA,
            symbolB: pair.symbolB,
            startDate: periodStart(pair.years * 12),
            endDate: TODAY_ISO(),
            amount: FIRST_AMOUNT,
            amountType: 'MONEY',
          });
          top();
        }}
      />

      {shared && (
        <ShareDialog
          open
          onOpenChange={(next) => !next && setSharing(null)}
          answer={shared}
          bought={
            sharing === 'screen'
              ? periodWords(question.startDate, question.endDate)
              : pastPeriodWords(sharedQuestion.startDate)
          }
          sold={sellWords(sharedQuestion.endDate)}
          title={`Keşke ${assetName(shared.symbolA)} yerine ${spokenName(shared.symbolB)} alsaydım.`}
          link={sharedToken ? shareUrlOf(sharedToken) : null}
          onLink={keep}
          name={`keske-${spokenName(shared.symbolB)}`}
        />
      )}
    </div>
  );
}
