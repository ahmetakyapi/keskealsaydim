import { useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from 'framer-motion';
import { ArrowRight, Check, LayoutDashboard, Menu, Moon, ShieldCheck, Sun, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ErrorState } from '@/components/ui/error-state';
import { ShimmerBlock } from '@/components/ui/skeleton';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { BrandLogo } from '@/components/BrandLogo';
import { MarketTicker } from '@/components/MarketTicker';
import { SymbolSearch } from '@/components/SymbolSearch';
import { HeroCompareChart } from '@/components/compare/HeroCompareChart';
import { Reveal, ScrollProgress } from '@/components/Motion';
import { SplitText } from '@/components/fx/SplitText';
import { Magnetic } from '@/components/fx/Magnetic';
import { PointerAurora } from '@/components/fx/PointerAurora';
import { SectionHeading } from '@/components/fx/SectionHeading';
import { GiantWordmark } from '@/components/fx/GiantWordmark';
import { RollText } from '@/components/fx/RollText';
import { getLenis, useSmoothScroll } from '@/components/fx/SmoothScroll';
import { FeatureBento } from '@/components/landing/FeatureBento';
import { RaceSection } from '@/components/landing/RaceSection';
import { Receipt } from '@/components/landing/Receipt';
import { Segmented } from '@/components/ui/segmented';
import { TodayMovers } from '@/components/landing/TodayMovers';
import { PopularComparisons } from '@/components/landing/PopularComparisons';
import { FaqAccordion } from '@/components/landing/FaqAccordion';
import { useDemoComparison } from '@/hooks/useQueries';
import { useAuthStore } from '@/stores/authStore';
import { useThemeStore } from '@/stores/themeStore';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery';
import { useMotionStore } from '@/stores/motionStore';
import { cn, EASE_BRAND, formatCurrency, formatLongDate, formatNumber } from '@/lib/utils';

/**
 * The landing page runs the product, it does not mock it.
 *
 * The previous version shipped a snapshot of hand-entered prices that were
 * months old, labelled the last one "Bugünkü değer", and printed USD series
 * with a ₺ sign. Every figure here comes from the same public compare
 * endpoint the app itself uses, so what a visitor sees is the real answer —
 * and they can change the inputs and watch it recompute.
 */

const PRESETS = [
  { label: 'THYAO / ASELS', a: 'THYAO', b: 'ASELS' },
  { label: 'GARAN / BIMAS', a: 'GARAN', b: 'BIMAS' },
  { label: 'EREGL / TUPRS', a: 'EREGL', b: 'TUPRS' },
  { label: 'THYAO / NVDA', a: 'THYAO', b: 'NVDA' },
] as const;

const AMOUNTS = [1_000, 10_000, 100_000] as const;

const RANGES = [
  { label: '1 Yıl', years: 1 },
  { label: '3 Yıl', years: 3 },
  { label: '5 Yıl', years: 5 },
] as const;

const FAQ = [
  {
    q: 'Veriler Nereden Geliyor?',
    a: 'Fiyat ve geçmiş veriler Yahoo Finance üzerinden alınır. Veriler 15 dakikaya kadar gecikmeli olabilir ve yalnızca bilgilendirme amaçlıdır.',
  },
  {
    q: 'Yabancı Hisseler Nasıl Hesaplanıyor?',
    a: 'ABD hisseleri dolar cinsinden işlem görür. Karşılaştırma ve portföy toplamları her işlem gününün kuruyla Türk lirasına çevrilir; böylece kur hareketi de sonuca yansır. Bugünkü kurla toptan çevirmek yanlış sonuç verirdi.',
  },
  {
    q: 'Hesap Açmadan Kullanabilir miyim?',
    a: 'Bu sayfadaki örnek karşılaştırmayı ve size gönderilen paylaşım bağlantılarını hesap açmadan kullanabilirsiniz. Kendi karşılaştırmalarınızı kaydetmek, portföy tutmak ve alarm kurmak için hesap gerekir.',
  },
  {
    q: 'Yatırım Tavsiyesi Veriyor musunuz?',
    a: 'Hayır. Uygulama yalnızca geçmiş fiyatlara dayalı hesaplama yapar. Geçmiş performans gelecekteki getirinin göstergesi değildir.',
  },
] as const;

const NAV_LINKS = [
  { href: '#demo', label: 'Deneyin' },
  { href: '#yaris', label: 'Beş Yol' },
  { href: '#ozellikler', label: 'Özellikler' },
  { href: '#hesap', label: 'Nasıl Hesaplanır' },
  { href: '#sss', label: 'Sorular' },
] as const;

export default function LandingPage() {
  useDocumentTitle();
  useSmoothScroll();
  const reduced = usePrefersReducedMotion();
  const introDone = useMotionStore((state) => state.introDone);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const { resolvedTheme, setTheme } = useThemeStore();

  const [symbolA, setSymbolA] = useState<string>(PRESETS[0].a);
  const [symbolB, setSymbolB] = useState<string>(PRESETS[0].b);
  const [years, setYears] = useState<number>(3);
  const [amount, setAmount] = useState<number>(10_000);
  const [menuOpen, setMenuOpen] = useState(false);

  // A query, not a mutation fired from an effect: the cache key carries the
  // inputs, so a fast preset switch cannot leave a stale chart on screen and
  // revisiting a combination is instant.
  const demo = useDemoComparison(symbolA, symbolB, years, amount);
  const result = demo.data ?? null;

  /** Opens a pair from further down the page in the live demo. */
  const loadDemo = (a: string, b: string, span?: number) => {
    setSymbolA(a);
    setSymbolB(b);
    if (span) setYears(span);
    scrollToId('demo');
  };

  const winnerIsB = result?.result.difference.winnerSymbol === 'B';
  const winnerSymbol = result ? (winnerIsB ? result.symbolB : result.symbolA) : '';
  const winnerLeg = result ? (winnerIsB ? result.result.symbolB : result.result.symbolA) : null;
  const loserLeg = result ? (winnerIsB ? result.result.symbolA : result.result.symbolB) : null;
  const gap = winnerLeg && loserLeg ? winnerLeg.endValue - loserLeg.endValue : 0;

  // Header slides away while reading down and returns on the first scroll up.
  const { scrollY } = useScroll();
  const [headerHidden, setHeaderHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useMotionValueEvent(scrollY, 'change', (latest) => {
    const previous = scrollY.getPrevious() ?? 0;
    setScrolled(latest > 12);
    setHeaderHidden(latest > previous && latest > 320 && !menuOpen);
  });

  // Hero parallax: as the hero scrolls out, the pitch drifts up and fades
  // while the product card tips back and settles — depth without a loop.
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const pitchY = useTransform(heroProgress, [0, 1], [0, 140]);
  const pitchOpacity = useTransform(heroProgress, [0, 0.7], [1, 0]);
  const cardRotate = useTransform(heroProgress, [0, 1], [0, 12]);
  const cardScale = useTransform(heroProgress, [0, 1], [1, 0.9]);
  const cardY = useTransform(heroProgress, [0, 1], [0, 80]);

  return (
    // `overflow-x-clip`, not `hidden`: hidden turns this into a scroll
    // container, which silently breaks every `position: sticky` inside it
    // (the header, and the pinned horizontal section).
    <div className="relative min-h-dvh overflow-x-clip">
      <a
        href="#demo"
        className="sr-only-focusable fixed left-4 top-4 z-[60] rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
      >
        İçeriğe atla
      </a>

      {/* ── Header ─────────────────────────────────────────────────────── */}
      <motion.header
        className={cn(
          'sticky top-0 z-30 border-b backdrop-blur-xl transition-[background-color,border-color] duration-500',
          scrolled ? 'border-border bg-surface/85' : 'border-transparent bg-surface/40'
        )}
        animate={{ y: headerHidden && !reduced ? '-100%' : '0%' }}
        transition={{ duration: 0.45, ease: EASE_BRAND }}
      >
        <ScrollProgress />
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4">
          <Link
            to="/"
            aria-label="Keşke Alsaydım ana sayfa"
            className="transition-transform duration-300 hover:scale-[1.03]"
          >
            <BrandLogo size="sm" />
          </Link>

          <nav className="hidden items-center gap-7 lg:flex" aria-label="Bölümler">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="group text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                <RollText>{item.label}</RollText>
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="max-[399px]:hidden"
              onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
              aria-label={resolvedTheme === 'dark' ? 'Açık temaya geç' : 'Koyu temaya geç'}
            >
              {resolvedTheme === 'dark' ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </Button>

            {isAuthenticated ? (
              <Button size="sm" asChild>
                <Link to="/dashboard">
                  <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                  Panele Git
                </Link>
              </Button>
            ) : (
              <>
                <Button variant="ghost" size="sm" asChild className="hidden sm:inline-flex">
                  <Link to="/login">Giriş Yap</Link>
                </Button>
                <Button size="sm" asChild>
                  <Link to="/register">Hesap Oluştur</Link>
                </Button>
              </>
            )}

            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setMenuOpen((current) => !current)}
              aria-label={menuOpen ? 'Menüyü kapat' : 'Menüyü aç'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </Button>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {menuOpen && (
            <motion.nav
              className="overflow-hidden border-t border-border px-4 lg:hidden"
              aria-label="Bölümler"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.4, ease: EASE_BRAND }}
            >
              <ul className="space-y-1 py-3">
                {NAV_LINKS.map((item, index) => (
                  <motion.li
                    key={item.href}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: 0.4,
                      ease: EASE_BRAND,
                      delay: 0.05 + index * 0.05,
                    }}
                  >
                    <a
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      className="block rounded-lg px-3 py-3 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                    >
                      {item.label}
                    </a>
                  </motion.li>
                ))}
                {/* The narrowest phones have no room for the toggle in the bar. */}
                <li className="min-[400px]:hidden">
                  <button
                    type="button"
                    onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
                    className="block w-full rounded-lg px-3 py-3 text-left text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                  >
                    {resolvedTheme === 'dark' ? 'Açık Tema' : 'Koyu Tema'}
                  </button>
                </li>
                {!isAuthenticated && (
                  <li>
                    <Link
                      to="/login"
                      className="block rounded-lg px-3 py-3 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                    >
                      Giriş Yap
                    </Link>
                  </li>
                )}
              </ul>
            </motion.nav>
          )}
        </AnimatePresence>
      </motion.header>

      <MarketTicker />

      <main>
        {/*
          ── Hero + live demo ─────────────────────────────────────────────
          One section, two columns: the pitch on the left, the working
          product on the right. `hero-fit` makes it occupy exactly one
          screen below the chrome from lg up; below that the columns stack
          and the section grows naturally.
        */}
        <section ref={heroRef} id="demo" className="scroll-anchor relative">
          {/* Clipped in its own layer so the blooms can't widen the page,
              while the section itself stays unclipped for the symbol
              search dropdown. */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            <PointerAurora />
          </div>

          <div className="hero-fit relative mx-auto grid w-full max-w-7xl items-center gap-8 px-4 py-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-10 lg:py-8 xl:gap-14">
            {/* Left: the pitch */}
            <motion.div
              className="text-center lg:text-left"
              style={reduced ? undefined : { y: pitchY, opacity: pitchOpacity }}
            >
              <h1 className="display hero-title">
                <SplitText
                  text="Keşke Onu Alsaydım"
                  play={introDone}
                  delay={0.1}
                  wordClassName={(word) => (word === 'Alsaydım' ? 'text-primary' : undefined)}
                />
              </h1>
              <p className="display-sm hero-subtitle mt-2 text-muted-foreground">
                <SplitText
                  text="Demeden Önce Rakamı Görün"
                  play={introDone}
                  delay={0.4}
                  stagger={0.05}
                />
              </p>

              <HeroIn play={introDone} delay={0.6}>
                <p className="hero-lede mx-auto mt-5 max-w-xl text-muted-foreground lg:mx-0">
                  Aynı parayı başka bir hisseye koysaydınız bugün elinizde ne olurdu? Geçmiş
                  fiyatlarla hesaplayın, portföyünüzü takip edin, sonucu paylaşın.
                </p>
              </HeroIn>

              <HeroIn play={introDone} delay={0.72}>
                <div className="mt-7 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
                  <Magnetic>
                    <Button size="lg" asChild className="group">
                      <Link to={isAuthenticated ? '/compare' : '/register'}>
                        {isAuthenticated ? 'Karşılaştırma Yap' : 'Hesap Oluştur'}
                        <ArrowRight
                          className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                          aria-hidden="true"
                        />
                      </Link>
                    </Button>
                  </Magnetic>
                  <Magnetic>
                    <Button size="lg" variant="outline" asChild>
                      <a href="#yaris">Aynı Para, Beş Yol</a>
                    </Button>
                  </Magnetic>
                </div>
              </HeroIn>

              <HeroIn play={introDone} delay={0.84}>
                <ul className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground lg:justify-start">
                  {['Kayıt Olmadan Deneyin', 'Temettü Dahil', 'Türk Lirası Bazlı'].map((item) => (
                    <li key={item} className="flex items-center gap-1">
                      <Check className="h-3 w-3 text-success" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </HeroIn>
            </motion.div>

            {/* Right: the product, running */}
            <HeroIn play={introDone} delay={0.3} className="min-w-0 [perspective:1400px]">
              <motion.div
                style={
                  reduced
                    ? undefined
                    : {
                        rotateX: cardRotate,
                        scale: cardScale,
                        y: cardY,
                        transformOrigin: 'center top',
                      }
                }
              >
                <Card className="lit-edge overflow-hidden border-primary/20 shadow-[0_40px_120px_-40px_hsl(var(--primary)/0.45)]">
                  <div className="border-b border-border bg-surface-raised/50 p-3.5 sm:p-4">
                    <Segmented
                      label="Hazır ikililer"
                      className="w-full"
                      value={
                        PRESETS.find((preset) => preset.a === symbolA && preset.b === symbolB)
                          ?.label ?? null
                      }
                      options={PRESETS.map((preset) => ({
                        value: preset.label,
                        label: preset.label,
                      }))}
                      onChange={(label) => {
                        const preset = PRESETS.find((item) => item.label === label);
                        if (!preset) return;
                        setSymbolA(preset.a);
                        setSymbolB(preset.b);
                      }}
                    />

                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      <SymbolSearch
                        label="Aldığınız Hisse"
                        value={symbolA}
                        onSelect={(item) => setSymbolA(item.symbol)}
                      />
                      <SymbolSearch
                        label="Alabileceğiniz Hisse"
                        value={symbolB}
                        onSelect={(item) => setSymbolB(item.symbol)}
                      />
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <Segmented
                        label="Yatırım tutarı"
                        value={amount}
                        options={AMOUNTS.map((value) => ({
                          value,
                          label: formatCurrency(value).replace(',00', ''),
                        }))}
                        onChange={setAmount}
                      />
                      <Segmented
                        label="Dönem"
                        value={years}
                        options={RANGES.map((range) => ({
                          value: range.years,
                          label: range.label,
                        }))}
                        onChange={setYears}
                      />
                    </div>
                  </div>

                  <CardContent className="p-3.5 sm:p-4">
                    {demo.isPending ? (
                      <div className="space-y-3">
                        <ShimmerBlock className="h-24 w-full rounded-xl" />
                        <ShimmerBlock className="hero-chart w-full rounded-xl" />
                      </div>
                    ) : demo.isError ? (
                      <ErrorState
                        error={demo.error}
                        title="Örnek hesaplanamadı"
                        onRetry={() => void demo.refetch()}
                        retrying={demo.isFetching}
                        compact
                      />
                    ) : result && winnerLeg && loserLeg ? (
                      <>
                        <div
                          // Names take their line's colour. Red would read as a
                          // loss, and the one that got away is the winner here.
                          className="rounded-xl border border-border bg-surface-raised/50 p-3.5"
                          // Recomputes as the visitor changes inputs; announce it.
                          role="status"
                          aria-live="polite"
                        >
                          <p className="text-xs text-muted-foreground">
                            {formatLongDate(result.startDate)} tarihinde{' '}
                            {formatCurrency(result.amount)} ile
                          </p>
                          {/* When the stock you bought wins, "THYAO alsaydınız" would
                            tell you to buy what you already hold. */}
                          <p className="display-sm mt-1 text-lg leading-snug sm:text-xl">
                            {winnerIsB ? (
                              <>
                                <span className="text-secondary">{winnerSymbol}</span>{' '}
                                alsaydınız{' '}
                              </>
                            ) : (
                              <>
                                İyi ki <span className="text-primary">{winnerSymbol}</span>{' '}
                                almışsınız: {result.symbolB} alsaydınız{' '}
                              </>
                            )}
                            <AnimatedNumber
                              value={Math.abs(gap)}
                              format="currency"
                              className="font-bold"
                            />{' '}
                            {winnerIsB ? 'daha fazlanız olurdu.' : 'daha azınız olurdu.'}
                          </p>

                          <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                            {[
                              {
                                label: result.symbolA,
                                value: result.result.symbolA.endValue,
                                percent: result.result.symbolA.profitPercent,
                              },
                              {
                                label: result.symbolB,
                                value: result.result.symbolB.endValue,
                                percent: result.result.symbolB.profitPercent,
                              },
                            ].map((leg) => (
                              <div key={leg.label}>
                                <dt className="text-xs text-muted-foreground">{leg.label}</dt>
                                <dd className="text-base font-semibold">
                                  <AnimatedNumber value={leg.value} format="currency" />
                                </dd>
                                <dd className="text-xs">
                                  <AnimatedNumber
                                    value={leg.percent}
                                    format="percent"
                                    className={leg.percent >= 0 ? 'text-success' : 'text-danger'}
                                  />
                                </dd>
                              </div>
                            ))}

                            <div>
                              <dt className="text-xs text-muted-foreground">Fark</dt>
                              <dd className="text-base font-semibold" data-numeric="">
                                {formatNumber(Math.abs(result.result.difference.percentagePoints))}{' '}
                                puan
                              </dd>
                              <dd className="text-xs text-muted-foreground">
                                {result.result.metrics.tradingDays} işlem günü
                              </dd>
                            </div>

                            <div>
                              <dt className="text-xs text-muted-foreground">En Sert Düşüş</dt>
                              <dd className="text-base font-semibold" data-numeric="">
                                %{formatNumber(winnerLeg.maxDrawdown)}
                              </dd>
                              <dd className="text-xs text-muted-foreground">{winnerSymbol} için</dd>
                            </div>
                          </dl>
                        </div>

                        <HeroCompareChart
                          className="mt-4"
                          chartClassName="hero-chart"
                          series={result.result.series}
                          symbolA={result.symbolA}
                          symbolB={result.symbolB}
                          amount={result.amount}
                        />

                        {(result.result.symbolA.currency !== 'TRY' ||
                          result.result.symbolB.currency !== 'TRY') && (
                          <p className="mt-2.5 flex items-start gap-1.5 text-xs text-muted-foreground">
                            <ShieldCheck
                              className="mt-0.5 h-3 w-3 shrink-0 text-primary"
                              aria-hidden="true"
                            />
                            Yabancı para birimindeki hisse, her işlem gününün kuruyla Türk lirasına
                            çevrildi.
                          </p>
                        )}
                      </>
                    ) : null}
                  </CardContent>
                </Card>
              </motion.div>
            </HeroIn>
          </div>
        </section>

        <RaceSection id="yaris" />
        <PopularComparisons onPick={({ a, b, years: span }) => loadDemo(a, b, span)} />
        <FeatureBento id="ozellikler" />
        <TodayMovers
          onPick={(symbol) => loadDemo(symbol === symbolA ? 'BIMAS' : symbolA, symbol)}
        />
        <Receipt id="hesap" />

        {/* ── FAQ ──────────────────────────────────────────────────────── */}
        <section id="sss" className="scroll-anchor relative border-t border-border bg-surface/40">
          <div className="mx-auto grid w-full max-w-7xl gap-x-16 px-4 py-20 sm:py-28 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)]">
            <SectionHeading
              align="left"
              title="Merak Edilenler"
              className="lg:sticky lg:top-28 lg:self-start"
            />
            <Reveal delay={0.06} amount={0.1}>
              <FaqAccordion items={FAQ} />
            </Reveal>
          </div>
        </section>

        {/* ── CTA ──────────────────────────────────────────────────────── */}
        <section className="relative overflow-hidden border-t border-border">
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            <PointerAurora />
          </div>

          <div className="relative mx-auto w-full max-w-7xl px-4 py-24 text-center sm:py-36">
            <h2 className="display mx-auto max-w-5xl text-[clamp(2.5rem,7vw,6rem)]">
              <SplitText
                text="Bir Sonraki Keşkeyi Yaşamadan Hesaplayın"
                trigger="view"
                wordClassName={(word) => (word === 'Hesaplayın' ? 'text-primary' : undefined)}
              />
            </h2>
            <Reveal delay={0.2}>
              <p className="mx-auto mt-6 max-w-lg text-balance text-muted-foreground">
                Portföyünüzü ekleyin, senaryolarınızı saklayın, aklınızdaki fiyata alarm kurun.
              </p>
              <div className="mt-9 flex justify-center">
                <Magnetic>
                  <Button size="lg" asChild className="group h-14 rounded-2xl px-8 text-base">
                    <Link to={isAuthenticated ? '/dashboard' : '/register'}>
                      {isAuthenticated ? 'Panele Git' : 'Hesap Oluştur'}
                      <ArrowRight
                        className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </Link>
                  </Button>
                </Magnetic>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-surface/40">
        <div className="mx-auto w-full max-w-7xl px-4 py-12">
          <div className="grid gap-8 grid-cols-2 sm:grid-cols-4">
            <div className="col-span-2">
              <BrandLogo size="sm" />
              <p className="mt-3 max-w-sm text-sm text-muted-foreground">
                Geçmişe dönük yatırım senaryolarını gerçek fiyatlarla hesaplayan, portföyünüzü Türk
                lirası bazında takip eden açık bir araç.
              </p>
            </div>

            <nav aria-labelledby="footer-product">
              <h2 id="footer-product" className="display-sm text-sm">
                Ürün
              </h2>
              <ul className="mt-3 space-y-2">
                {[
                  { href: '#demo', label: 'Canlı Deneyin' },
                  { href: '#ozellikler', label: 'Özellikler' },
                  { href: '#hesap', label: 'Nasıl Hesaplanır' },
                  { href: '#sss', label: 'Sık Sorulanlar' },
                ].map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      className="link-draw text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-labelledby="footer-account">
              <h2 id="footer-account" className="display-sm text-sm">
                Hesap
              </h2>
              <ul className="mt-3 space-y-2">
                {(isAuthenticated
                  ? [
                      { to: '/dashboard', label: 'Panel' },
                      { to: '/compare', label: 'Karşılaştır' },
                      { to: '/portfolio', label: 'Portföyüm' },
                      { to: '/settings', label: 'Ayarlar' },
                    ]
                  : [
                      { to: '/register', label: 'Kayıt Ol' },
                      { to: '/login', label: 'Giriş Yap' },
                    ]
                ).map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="link-draw text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div className="mt-10 flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-foreground">
              Veriler Yahoo Finance kaynaklıdır ve 15 dakikaya kadar gecikmeli olabilir.
            </p>
            <p className="text-xs text-muted-foreground">
              Yatırım tavsiyesi değildir. Geçmiş performans gelecekteki getirinin göstergesi
              değildir.
            </p>
          </div>
        </div>

        {/* Edge-to-edge sign-off. Sized in vw so it always spans the width. */}
        <div className="overflow-hidden px-4 pb-4">
          <GiantWordmark className="text-center text-[10.4vw]" />
        </div>
      </footer>
    </div>
  );
}

/** Through Lenis when it runs, so the jump glides like the rest of the page. */
function scrollToId(id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  const lenis = getLenis();
  if (lenis) lenis.scrollTo(target, { offset: -72 });
  else target.scrollIntoView();
}

/**
 * Hero entrance that waits for the preloader. Under reduced motion it is a
 * plain div; otherwise it holds hidden until `play`, then rises in.
 */
function HeroIn({
  children,
  className,
  delay = 0,
  play,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  play: boolean;
}) {
  const reduced = usePrefersReducedMotion();
  if (reduced) return <div className={className}>{children}</div>;

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      animate={play ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
      transition={{ duration: 0.9, ease: EASE_BRAND, delay: play ? delay : 0 }}
    >
      {children}
    </motion.div>
  );
}
