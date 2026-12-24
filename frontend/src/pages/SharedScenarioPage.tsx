import { useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PenLine, Undo2, UserPlus } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { AllDays } from '@/components/compare/AllDays';
import { CompareScene } from '@/components/compare/CompareScene';
import { Button } from '@/components/ui/button';
import { CompareSentence, type CompareDraft } from '@/components/wish/CompareSentence';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useComparison, useSharedScenario } from '@/hooks/useQueries';
import { getApiErrorMessage, isRetryableError } from '@/lib/api-error';
import { missingIn, writeQuestion, type Question } from '@/lib/ask';
import { assetName } from '@/lib/symbols';
import { formatLongDate } from '@/lib/utils';
import { parseAmount } from '@/lib/wish';
import { useAuthStore } from '@/stores/authStore';

const NOTHING: Question = {
  symbolA: '',
  symbolB: '',
  startDate: '',
  endDate: '',
  amount: 0,
  amountType: 'MONEY',
};

/**
 * The public view of a shared wish, in its owner's words. Deliberately outside
 * the auth guard: whoever gets the link has no account yet. Its words open like
 * in the app, and from the first changed one on it is the reader's own wish.
 */
export default function SharedScenarioPage() {
  const { token } = useParams<{ token: string }>();
  const signedIn = useAuthStore((state) => state.isAuthenticated);
  const { data, isLoading, error, isFetching, refetch } = useSharedScenario(token);
  useDocumentTitle(
    data
      ? `${assetName(data.symbolA)} Yerine ${assetName(data.symbolB)}`
      : 'Paylaşılan Karşılaştırma'
  );

  const shared: Question | null = data
    ? {
        symbolA: data.symbolA,
        symbolB: data.symbolB,
        startDate: data.startDate.slice(0, 10),
        endDate: (data.endDate ?? data.createdAt).slice(0, 10),
        amount: data.amount,
        amountType: data.amountType,
      }
    : null;

  /** The reader's own question, once a word was changed. */
  const [own, setOwn] = useState<Question | null>(null);
  const [draft, setDraft] = useState<CompareDraft | null>(null);
  const mine = useComparison(own ?? NOTHING);
  const start = own ?? shared;
  const words = useRef<CompareDraft | null>(null);
  words.current = draft ?? (start && { ...start, amount: String(start.amount).replace('.', ',') });
  const shown = words.current;

  const change = (next: Partial<CompareDraft>) => {
    if (!words.current) return;
    words.current = { ...words.current, ...next };
    setDraft(words.current);
  };
  const asked = (): Question | null =>
    words.current && { ...words.current, amount: parseAmount(words.current.amount) };
  const done = () => {
    const next = asked();
    if (next && missingIn(next) === null && JSON.stringify(next) !== JSON.stringify(start))
      setOwn(next);
  };
  const back = () => {
    setOwn(null);
    setDraft(null);
  };

  const answer = own ? (mine.data ?? data ?? null) : (data ?? null);
  const pending = own ? mine.isFetching && (mine.isPlaceholderData || !mine.data) : isLoading;
  const gone = error !== null && !isRetryableError(error);
  const missing = shown ? missingIn({ ...shown, amount: parseAmount(shown.amount) }) : null;

  const address = own && `/compare?${new URLSearchParams(writeQuestion(own))}`;
  const actions = own ? (
    <>
      <Button asChild className="xl:order-2">
        <Link
          to={signedIn ? (address ?? '') : `/register?next=${encodeURIComponent(address ?? '')}`}
        >
          {signedIn ? (
            <PenLine className="h-4 w-4" aria-hidden="true" />
          ) : (
            <UserPlus className="h-4 w-4" aria-hidden="true" />
          )}
          {signedIn ? 'Karşılaştırmada Aç' : 'Hesap Oluştur ve Kaydet'}
        </Link>
      </Button>
      <Button variant="ghost" onClick={back}>
        <Undo2 className="h-4 w-4" aria-hidden="true" />
        Paylaşılana Dön
      </Button>
    </>
  ) : data ? (
    <Button onClick={() => document.getElementById('wish-a')?.click()}>
      <PenLine className="h-4 w-4" aria-hidden="true" />
      Kendi Keşkenizi Yazın
    </Button>
  ) : (
    !isLoading &&
    gone && (
      <Button asChild>
        <Link to={signedIn ? '/compare' : '/'}>
          <PenLine className="h-4 w-4" aria-hidden="true" />
          Kendi Keşkenizi Yazın
        </Link>
      </Button>
    )
  );

  const ownFailed = own && mine.error && !mine.isFetching;

  return (
    <div className="min-h-dvh overflow-x-clip">
      <header className="border-b border-border">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link to="/" aria-label="Ana sayfaya git" className="rounded-lg">
            <BrandLogo size="sm" />
          </Link>
          <Button variant="ghost" asChild>
            <Link to={signedIn ? '/dashboard' : '/login'}>
              {signedIn ? 'Panele Git' : 'Giriş Yap'}
            </Link>
          </Button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-4 [--gutter:1rem] sm:p-6">
        <h1 className="sr-only">
          {data
            ? data.title || `${assetName(data.symbolA)} yerine ${assetName(data.symbolB)}`
            : 'Paylaşılan keşke'}
        </h1>
        <CompareScene
          voice={own ? 'you' : 'me'}
          sentence={
            shown ? (
              <CompareSentence
                draft={shown}
                missing={missing}
                price={answer && !pending ? answer.result.symbolA.startPrice : undefined}
                onChange={change}
                onDone={done}
                onSwap={() => {
                  change({ symbolA: shown.symbolB, symbolB: shown.symbolA });
                  done();
                }}
              />
            ) : (
              <p className="wish-scene">Keşke…</p>
            )
          }
          answer={answer}
          pending={pending}
          failed={
            ownFailed ? (
              <>
                <p>{getApiErrorMessage(mine.error)}</p>
                <Button variant="outline" onClick={() => void mine.refetch()}>
                  Tekrar Dene
                </Button>
              </>
            ) : error && !isFetching ? (
              gone ? (
                <p>
                  Bu keşke artık yok.
                  <span className="mt-1.5 block text-base font-normal text-foreground/75">
                    Sahibi silmiş ya da bağlantı eksik kopyalanmış olabilir.
                  </span>
                </p>
              ) : (
                <>
                  <p>
                    Sayfa açılamadı.
                    <span className="mt-1.5 block text-base font-normal text-foreground/75">
                      {getApiErrorMessage(error)}
                    </span>
                  </p>
                  <Button variant="outline" onClick={() => void refetch()}>
                    Tekrar Dene
                  </Button>
                </>
              )
            ) : null
          }
          actions={actions}
        />

        {answer && !ownFailed && answer.result.series.length >= 10 && (
          <AllDays
            series={answer.result.series}
            nameA={assetName(answer.symbolA)}
            nameB={assetName(answer.symbolB)}
            amount={answer.result.symbolA.startValue}
            voice={own ? 'you' : 'me'}
          />
        )}

        {data && !own && (
          <p className="pb-4 text-center text-sm text-muted-foreground">
            {formatLongDate(data.createdAt)} tarihinde paylaşıldı.
          </p>
        )}
      </main>
    </div>
  );
}
