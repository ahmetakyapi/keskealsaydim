import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { ArrowRight, LayoutDashboard, Menu, Moon, Sun, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BrandLogo } from '@/components/BrandLogo';
import { MarketTicker } from '@/components/MarketTicker';
import { Reveal, ScrollProgress } from '@/components/Motion';
import { SplitText } from '@/components/fx/SplitText';
import { SectionHeading } from '@/components/fx/SectionHeading';
import { GiantWordmark } from '@/components/fx/GiantWordmark';
import { RollText } from '@/components/fx/RollText';
import { getLenis, useSmoothScroll } from '@/components/fx/SmoothScroll';
import { WishHero, type Wish } from '@/components/landing/WishHero';
import { FeatureBento } from '@/components/landing/FeatureBento';
import { RaceSection } from '@/components/landing/RaceSection';
import { Receipt } from '@/components/landing/Receipt';
import { TodayMovers } from '@/components/landing/TodayMovers';
import { PopularComparisons } from '@/components/landing/PopularComparisons';
import { FaqAccordion } from '@/components/landing/FaqAccordion';
import { useShowcase } from '@/hooks/useQueries';
import { DuelLine } from '@/components/ui/sparkline';
import { useAuthStore } from '@/stores/authStore';
import { useThemeStore } from '@/stores/themeStore';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery';
import { cn, EASE_BRAND } from '@/lib/utils';

/**
 * The landing page runs the product, it does not mock it.
 *
 * The previous version shipped a snapshot of hand-entered prices that were
 * months old, labelled the last one "Bugünkü değer", and printed USD series
 * with a ₺ sign. Every figure here comes from the same public compare
 * endpoint the app itself uses, so what a visitor sees is the real answer —
 * and they can change the inputs and watch it recompute.
 */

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
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const { resolvedTheme, setTheme } = useThemeStore();

  const [wish, setWish] = useState<Wish>({
    symbolA: 'THYAO',
    symbolB: 'ASELS',
    years: 3,
    amount: 10_000,
  });
  const { symbolA, symbolB, years, amount } = wish;
  const change = (next: Partial<Wish>) => setWish((current) => ({ ...current, ...next }));
  const [menuOpen, setMenuOpen] = useState(false);

  /** Opens a pair from further down the page in the hero's sentence. */
  const loadDemo = (a: string, b: string, span?: number) => {
    change({ symbolA: a, symbolB: b, ...(span ? { years: span } : {}) });
    scrollToId('demo');
  };

  // Header slides away while reading down and returns on the first scroll up.
  const { scrollY } = useScroll();
  const [headerHidden, setHeaderHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useMotionValueEvent(scrollY, 'change', (latest) => {
    const previous = scrollY.getPrevious() ?? 0;
    setScrolled(latest > 12);
    setHeaderHidden(latest > previous && latest > 320 && !menuOpen);
  });

  return (
    // `overflow-x-clip`, not `hidden`: hidden turns this into a scroll
    // container, which silently breaks every `position: sticky` inside it
    // (the header, and the pinned horizontal section).
    <div className="relative min-h-dvh overflow-x-clip">
      <a
        href="#demo"
        className="sr-only-focusable fixed left-4 top-4 z-[60] rounded-lg bg-action px-4 py-2 text-sm font-medium text-action-foreground"
      >
        İçeriğe atla
      </a>

      {/* ── Header ─────────────────────────────────────────────────────── */}
      <motion.header
        className={cn(
          'sticky top-0 z-30 border-b backdrop-blur-xl transition-[background-color,border-color] duration-500',
          // Part of the stage until the page moves under it.
          scrolled || menuOpen ? 'border-border bg-surface/90' : 'stage border-transparent'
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

      <main>
        <WishHero
          id="demo"
          symbolA={symbolA}
          symbolB={symbolB}
          years={years}
          amount={amount}
          onChange={change}
        />
        <MarketTicker />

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
        <section className="stage relative overflow-hidden">
          <div className="mx-auto w-full max-w-7xl px-4 pt-20 sm:pt-28">
            <h2 className="wish max-w-5xl leading-[1.08]">
              <SplitText text="Bir Sonraki Keşkeyi Yaşamadan Hesaplayın" trigger="view" />
            </h2>
            <Reveal delay={0.2}>
              <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-5">
                <Button size="lg" asChild className="group h-14 rounded-2xl px-8 text-base">
                  <Link to={isAuthenticated ? '/dashboard' : '/register'}>
                    {isAuthenticated ? 'Panele Git' : 'Hesap Oluştur'}
                    <ArrowRight
                      className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </Link>
                </Button>
                <p className="max-w-sm text-muted-foreground">
                  Portföyünüzü ekleyin, senaryolarınızı saklayın, aklınızdaki fiyata alarm kurun.
                </p>
              </div>
            </Reveal>
          </div>
          <ClosingShape />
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

/** The page ends on the shape it began with: the first pair, edge to edge. */
function ClosingShape() {
  const pair = useShowcase().data?.pairs[0];
  return pair ? (
    <DuelLine valuesA={pair.valuesA} valuesB={pair.valuesB} className="mt-6 block h-44 sm:h-64" />
  ) : (
    <div className="mt-6 h-44 sm:h-64" />
  );
}
